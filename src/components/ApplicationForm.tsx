import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { useRef } from "react";
import {
  Controller,
  useForm,
  useWatch,
  type FieldErrors,
} from "react-hook-form";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type ScrollViewInstance,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import AppButton from "@/components/AppButton";
import Field from "@/components/Field";
import StatusSelector from "@/components/StatusSelector";
import type { Status } from "@/constants/statuses";
import { useApplications } from "@/context/ApplicationsContext";
import { useTheme } from "@/context/ThemeContext";
import {
  applicationSchema,
  emptyFormValues,
  type Application,
  type ApplicationFormValues,
} from "@/schemas/applicationSchema";
import { confirmDelete, showMessage } from "@/utils/dialogs";
import { maskDate, today } from "@/utils/dates";

type Props = {
  // Present when editing. Absent when adding a new application.
  application?: Application;
};

// Top to bottom, so a failed save can scroll to whichever error comes first.
const FIELD_ORDER: (keyof ApplicationFormValues)[] = [
  "company",
  "jobTitle",
  "location",
  "dateApplied",
  "interviewDate",
  "offerAmount",
  "salaryMin",
  "salaryMax",
  "contactEmail",
  "notes",
];

// The id is set by storage and is never edited, so the form leaves it out.
const toFormValues = ({ id: _id, ...values }: Application): ApplicationFormValues =>
  values;

const ApplicationForm = ({ application }: Props) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colours } = useTheme();
  const { addApplication, updateApplication, removeApplication } =
    useApplications();

  const isEditing = application !== undefined;

  const scrollRef = useRef<ScrollViewInstance>(null);
  const fieldPositions = useRef<Partial<Record<string, number>>>({});

  // Remembers a typed interview date while another status is selected, so an
  // accidental tap on the wrong status does not throw the date away.
  const stashedInterviewDate = useRef("");

  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    trigger,
    clearErrors,
    formState: { errors, isSubmitting, isSubmitted },
  } = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationSchema),
    // Errors stay quiet until the first press of Save, so a person is not
    // scolded while still typing. After that they re-check on every change and
    // clear as soon as the problem is fixed.
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: application ? toFormValues(application) : emptyFormValues,
  });

  // useWatch instead of watch(): it returns a plain value, which the React
  // Compiler can follow, and it only re-renders for the fields named here.
  const status = useWatch({ control, name: "status" });
  const offerAmount = useWatch({ control, name: "offerAmount" });
  const notes = useWatch({ control, name: "notes" });

  const showInterviewDate = status === "Interview";
  // The offer amount stays on screen while it holds text, even after the status
  // moves away from Offer. Hiding it would leave the "must be empty" rule
  // failing under a field nobody can see.
  const showOfferAmount = status === "Offer" || offerAmount !== "";

  const trackPosition = (name: string) => (event: LayoutChangeEvent) => {
    fieldPositions.current[name] = event.nativeEvent.layout.y;
  };

  const changeStatus = (next: Status, onChange: (value: Status) => void) => {
    if (next === status) return;
    onChange(next);

    if (next === "Interview") {
      if (getValues("interviewDate") === "") {
        setValue("interviewDate", stashedInterviewDate.current);
      }
    } else {
      // Clearing the hidden date means a value nobody can see can never fail a
      // rule, and a saved Offer or Rejected record carries no stale date.
      const typed = getValues("interviewDate");
      if (typed !== "") stashedInterviewDate.current = typed;
      setValue("interviewDate", "");
    }

    // The two conditional fields just changed meaning. Re-check them if the
    // person has already tried to save, otherwise drop any message left over
    // from the previous status.
    if (isSubmitted) {
      trigger(["interviewDate", "offerAmount"]);
    } else {
      clearErrors(["interviewDate", "offerAmount"]);
    }
  };

  const goBack = () => {
    // Opened straight from a link there may be nothing to go back to.
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  const onSubmit = async (values: ApplicationFormValues) => {
    try {
      if (application) await updateApplication(application.id, values);
      else await addApplication(values);
      goBack();
    } catch {
      showMessage(
        "Could not save",
        "Your application was not saved. Please try again.",
      );
    }
  };

  // A long form can hide the problem above the Save button, so jump to it.
  const onInvalid = (invalid: FieldErrors<ApplicationFormValues>) => {
    const first = FIELD_ORDER.find((name) => invalid[name] !== undefined);
    const y = first ? fieldPositions.current[first] : undefined;
    if (y !== undefined) {
      scrollRef.current?.scrollTo({ y: Math.max(0, y - 16), animated: true });
    }
  };

  // handleSubmit is called on press rather than while rendering, because
  // onInvalid reads refs and the React Compiler rejects refs read in render.
  const save = () => handleSubmit(onSubmit, onInvalid)();

  const handleDelete = () => {
    if (!application) return;

    confirmDelete(
      "Delete application?",
      "This cannot be undone.",
      async () => {
        // Leave the screen first. Removing the record while it is still open
        // would redraw it as "not found" during the slide-out.
        goBack();
        try {
          await removeApplication(application.id);
        } catch {
          showMessage(
            "Could not delete",
            "The application was not deleted. Please try again.",
          );
        }
      },
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      // iOS handles the keyboard through the ScrollView below, which knows
      // about the Stack header. Padding here would come up short by the
      // header height and leave the lower fields under the keyboard.
      behavior={Platform.OS === "android" ? "height" : undefined}
    >
      <ScrollView
        ref={scrollRef}
        style={styles.flex}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 40 },
        ]}
        // Without "handled", the first tap on Save only closes the keyboard.
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
      >
        <Controller
          control={control}
          name="company"
          render={({ field: { value, onChange, onBlur } }) => (
            <Field
              label="Company"
              required
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.company?.message}
              onLayout={trackPosition("company")}
              placeholder="e.g. Suncor Energy"
              autoCapitalize="words"
            />
          )}
        />

        <Controller
          control={control}
          name="jobTitle"
          render={({ field: { value, onChange, onBlur } }) => (
            <Field
              label="Job title"
              required
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.jobTitle?.message}
              onLayout={trackPosition("jobTitle")}
              placeholder="e.g. Junior Software Developer"
              autoCapitalize="words"
            />
          )}
        />

        <Controller
          control={control}
          name="location"
          render={({ field: { value, onChange, onBlur } }) => (
            <Field
              label="Location"
              required
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.location?.message}
              onLayout={trackPosition("location")}
              placeholder="A city, or Remote"
              autoCapitalize="words"
            />
          )}
        />

        <Controller
          control={control}
          name="dateApplied"
          // Changing this date can make the interview date valid or invalid,
          // and RHF only re-checks the field that changed unless told to.
          rules={{ deps: ["interviewDate"] }}
          render={({ field: { value, onChange, onBlur } }) => (
            <Field
              label="Date applied"
              required
              value={value}
              onChangeText={(text) => onChange(maskDate(text))}
              onBlur={onBlur}
              error={errors.dateApplied?.message}
              onLayout={trackPosition("dateApplied")}
              placeholder="YYYY-MM-DD"
              keyboardType="number-pad"
              maxLength={10}
              action={
                <Pressable
                  onPress={() => onChange(today())}
                  accessibilityRole="button"
                  accessibilityLabel="Use today's date"
                  hitSlop={8}
                >
                  <Text style={[styles.link, { color: colours.accent }]}>
                    Use today
                  </Text>
                </Pressable>
              }
            />
          )}
        />

        <View style={styles.group}>
          <Text style={[styles.groupLabel, { color: colours.text }]}>
            Status <Text style={{ color: colours.danger }}>*</Text>
          </Text>
          <Controller
            control={control}
            name="status"
            render={({ field: { value, onChange } }) => (
              <StatusSelector
                value={value}
                onChange={(next) => changeStatus(next, onChange)}
              />
            )}
          />
        </View>

        {showInterviewDate ? (
          <Controller
            control={control}
            name="interviewDate"
            render={({ field: { value, onChange, onBlur } }) => (
              <Field
                label="Interview date"
                required
                value={value}
                onChangeText={(text) => onChange(maskDate(text))}
                onBlur={onBlur}
                error={errors.interviewDate?.message}
                onLayout={trackPosition("interviewDate")}
                placeholder="YYYY-MM-DD"
                keyboardType="number-pad"
                maxLength={10}
              />
            )}
          />
        ) : null}

        {showOfferAmount ? (
          <Controller
            control={control}
            name="offerAmount"
            render={({ field: { value, onChange, onBlur } }) => (
              <Field
                label="Offer amount (CAD per year)"
                required={status === "Offer"}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.offerAmount?.message}
                onLayout={trackPosition("offerAmount")}
                placeholder="e.g. 85000"
                // "numeric" rather than "number-pad": Android's number-pad has
                // no decimal point, so a decimal could never be typed to see
                // the whole-number message.
                keyboardType="numeric"
              />
            )}
          />
        ) : null}

        <Controller
          control={control}
          name="salaryMin"
          // The maximum is compared against this value, so it re-checks too.
          rules={{ deps: ["salaryMax"] }}
          render={({ field: { value, onChange, onBlur } }) => (
            <Field
              label="Salary minimum (CAD per year)"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.salaryMin?.message}
              onLayout={trackPosition("salaryMin")}
              placeholder="e.g. 70000"
              keyboardType="numeric"
            />
          )}
        />

        <Controller
          control={control}
          name="salaryMax"
          render={({ field: { value, onChange, onBlur } }) => (
            <Field
              label="Salary maximum (CAD per year)"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.salaryMax?.message}
              onLayout={trackPosition("salaryMax")}
              placeholder="e.g. 90000"
              keyboardType="numeric"
            />
          )}
        />

        <Controller
          control={control}
          name="contactEmail"
          render={({ field: { value, onChange, onBlur } }) => (
            <Field
              label="Contact email"
              value={value}
              // Emails never contain spaces, and keyboards often add one after
              // autocomplete, which would fail an otherwise good address.
              onChangeText={(text) => onChange(text.replace(/\s/g, ""))}
              onBlur={onBlur}
              error={errors.contactEmail?.message}
              onLayout={trackPosition("contactEmail")}
              placeholder="recruiter@company.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          )}
        />

        <Controller
          control={control}
          name="notes"
          render={({ field: { value, onChange, onBlur } }) => (
            <Field
              label="Notes"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.notes?.message}
              onLayout={trackPosition("notes")}
              placeholder="Anything worth remembering about this application"
              multiline
              action={
                <Text
                  style={[
                    styles.counter,
                    { color: notes.length > 500 ? colours.danger : colours.muted },
                  ]}
                >
                  {notes.length}/500
                </Text>
              }
            />
          )}
        />

        <View style={styles.actions}>
          <AppButton
            label={isEditing ? "Save changes" : "Add application"}
            onPress={save}
            busy={isSubmitting}
          />
          {isEditing ? (
            <AppButton
              label="Delete application"
              variant="danger"
              onPress={handleDelete}
            />
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 16,
  },
  group: {
    gap: 6,
  },
  groupLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  link: {
    fontSize: 14,
    fontWeight: "600",
  },
  counter: {
    fontSize: 12,
  },
  actions: {
    gap: 12,
    marginTop: 8,
  },
});

export default ApplicationForm;

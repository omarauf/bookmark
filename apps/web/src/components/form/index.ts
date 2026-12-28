export * from "./common/form-card";

import { createFormHook } from "@tanstack/react-form";
import { SubmitButton } from "./components/submit-button";
import { fieldContext, formContext } from "./context";
import { AutocompleteField } from "./fields/autocomplete";
import { ButtonGroupField } from "./fields/button-groups";
import { CheckboxField } from "./fields/checkbox";
import { CheckboxGroupField } from "./fields/checkbox-group";
import { ColorField } from "./fields/color";
import { DateField } from "./fields/date";
import { DateRangeField } from "./fields/date-range";
import { FileUploadField } from "./fields/file";
import { FileImageUploadField } from "./fields/file-image";
import { InputField } from "./fields/input";
import { ListPickerField } from "./fields/list-picker";
import { MultiSelectField } from "./fields/multi-select";
import { NumberField } from "./fields/number";
import { PasswordField } from "./fields/password";
import { RadioField } from "./fields/radio";
import { SelectField } from "./fields/select";
import { SliderRangeField } from "./fields/slider-range";
import { StarRatingField } from "./fields/star-rating";
import { SwitchField } from "./fields/switch";
import { TabsField } from "./fields/tab";
import { TextareaField } from "./fields/textarea";
import { ToggleGroupField } from "./fields/toggle-group";
import { TreeSelectorField } from "./fields/tree-selector";

export const { useAppForm, withForm, withFieldGroup } = createFormHook({
  fieldComponents: {
    Autocomplete: AutocompleteField,
    Input: InputField,
    Color: ColorField,
    File: FileUploadField,
    Image: FileImageUploadField,
    Number: NumberField,
    Password: PasswordField,
    Select: SelectField,
    MultiSelect: MultiSelectField,
    ListPicker: ListPickerField,
    Checkbox: CheckboxField,
    CheckboxGroup: CheckboxGroupField,
    Radio: RadioField,
    Textarea: TextareaField,
    Tabs: TabsField,
    Date: DateField,
    DateRange: DateRangeField,
    SliderRange: SliderRangeField,
    ToggleGroup: ToggleGroupField,
    Switch: SwitchField,
    ButtonGroup: ButtonGroupField,
    TreeSelector: TreeSelectorField,
    StarRating: StarRatingField,
  },
  formComponents: {
    SubmitButton,
  },
  fieldContext,
  formContext,
});

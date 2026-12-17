import { Controller, useFormContext, useWatch } from "react-hook-form";
import { Link } from "react-router-dom";
import { getOwnerName, type Account } from "@/features/accounts";
import {
  CATEGORY_TYPE_LABEL_KEYS,
  CATEGORY_TYPES,
  useAccountCategories,
} from "@/features/categories";
import {
  DatePicker,
  Field,
  FieldDescription,
  FieldError,
  Input,
  SearchSelect,
  SegmentedControl,
  Select,
} from "@/shared/ui";
import type { TransactionFormInput } from "./transactionForm.model";
import type { ParseKeys } from "i18next";
import { Trans, useTranslation } from "react-i18next";

const getTypeItems = (t: (key: ParseKeys) => string) =>
  CATEGORY_TYPES.map((type) => ({
    value: type,
    label: t(CATEGORY_TYPE_LABEL_KEYS[type]),
  }));

type TransactionFormFieldsProps = {
  // рахунки з getWritableAccounts
  accounts: Account[];
};

// поля транзакції; рендериться всередині <Form> з useTransactionForm
function TransactionFormFields({ accounts }: TransactionFormFieldsProps) {
  const { t } = useTranslation();
  const {
    register,
    control,
    getValues,
    setValue,
    formState: { errors },
  } = useFormContext<TransactionFormInput>();
  const [type, accountId] = useWatch({ control, name: ["type", "accountId"] });

  const account = accounts.find(({ id }) => id === accountId);
  // категорії належать власнику рахунку, тож список залежить від обраного рахунку
  const { data: categories } = useAccountCategories(accountId);

  const accountItems = accounts.map((item) => ({
    value: item.id,
    // у чужого рахунку додаємо власника: у двох людей можуть бути однакові назви
    label: [item.name, item.currency, !item.isMine && getOwnerName(item)]
      .filter(Boolean)
      .join(" · ")
      .concat(item.archived ? t("common.archivedSuffix") : ""),
  }));

  const categoryItems = (categories ?? [])
    .filter((category) => category.type === type)
    .map((category) => ({ value: category.id, label: category.name }));

  return (
    <>
      <Controller
        control={control}
        name="type"
        render={({ field }) => (
          <SegmentedControl
            aria-label={t("transactions.form.type")}
            items={getTypeItems(t)}
            value={field.value}
            onValueChange={(next) => {
              field.onChange(next);
              // категорія іншого типу до нової транзакції не підходить — скидаємо її
              const category = categories?.find(
                ({ id }) => id === getValues("categoryId"),
              );
              if (category?.type !== next) setValue("categoryId", "");
            }}
          />
        )}
      />

      <div className="grid items-start gap-4 sm:grid-cols-2">
        <Field data-invalid={!!errors.amount}>
          <Input
            label={t("transactions.form.amount")}
            inputMode="decimal"
            autoComplete="off"
            placeholder={t("transactions.form.amountPlaceholder")}
            suffix={account?.currency}
            aria-invalid={!!errors.amount}
            {...register("amount")}
          />
          <FieldError errors={[errors.amount]} />
        </Field>

        <Field>
          <Controller
            control={control}
            name="date"
            render={({ field }) => (
              <DatePicker
                label={t("transactions.details.date")}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </Field>

        <Field data-invalid={!!errors.accountId}>
          <Controller
            control={control}
            name="accountId"
            render={({ field }) => (
              <Select
                label={t("transactions.details.account")}
                items={accountItems}
                placeholder={t("transactions.form.chooseAccount")}
                name={field.name}
                value={field.value || null}
                onValueChange={(value) => {
                  if (!value) return;
                  const ownerOf = (id: string) =>
                    accounts.find((item) => item.id === id)?.ownerId;
                  // у рахунку іншого власника інший список категорій — обрана там недоступна
                  if (ownerOf(value) !== ownerOf(field.value))
                    setValue("categoryId", "");
                  field.onChange(value);
                }}
                disabled={accounts.length === 0}
                aria-invalid={!!errors.accountId}
              />
            )}
          />
          {accounts.length === 0 ? (
            <FieldDescription className="text-12">
              <Trans
                i18nKey="transactions.form.noAccounts"
                components={{ link: <Link to="/accounts" /> }}
              />
            </FieldDescription>
          ) : (
            <FieldError errors={[errors.accountId]} />
          )}
        </Field>

        <Field data-invalid={!!errors.categoryId}>
          <Controller
            control={control}
            name="categoryId"
            render={({ field }) => (
              <SearchSelect
                label={t("transactions.details.category")}
                items={categoryItems}
                placeholder={
                  categories
                    ? t("transactions.form.chooseCategory")
                    : t("common.loadingEllipsis")
                }
                searchPlaceholder={t("transactions.searchCategory")}
                emptyText={t("transactions.noCategoryMatch")}
                name={field.name}
                value={field.value || null}
                onValueChange={(value) => value && field.onChange(value)}
                disabled={categoryItems.length === 0}
                aria-invalid={!!errors.categoryId}
              />
            )}
          />
          {/* підказка лише коли список уже завантажено; категорії чужого рахунку створює його власник */}
          {categories && categoryItems.length === 0 ? (
            <FieldDescription className="text-12">
              {account?.isMine === false ? (
                t("transactions.form.noOwnerCategories")
              ) : (
                <Trans
                  i18nKey="transactions.form.noCategories"
                  components={{ link: <Link to="/categories" /> }}
                />
              )}
            </FieldDescription>
          ) : (
            <FieldError errors={[errors.categoryId]} />
          )}
        </Field>
      </div>

      <Field data-invalid={!!errors.description}>
        <Input
          label={t("transactions.details.description")}
          autoComplete="off"
          placeholder={t("transactions.form.descriptionPlaceholder")}
          maxLength={255}
          aria-invalid={!!errors.description}
          {...register("description")}
        />
        <FieldError errors={[errors.description]} />
      </Field>

      <FieldError errors={[errors.root]} />
    </>
  );
}

export { TransactionFormFields };
export type { TransactionFormFieldsProps };

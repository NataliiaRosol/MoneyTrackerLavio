import { getErrorMessage } from "@/shared/api";
import { FieldError, InfoNote, Modal } from "@/shared/ui";
import type { Category } from "./categories.api";
import { useDeleteCategory } from "./categories.hooks";
import { useTranslation } from "react-i18next";

// транзакції посилаються на категорію з onDelete: NoAction, тож бекенд відповідає FK_ERROR
type DeleteCategoryModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: Category | null;
};

function DeleteCategoryModal({
  open,
  onOpenChange,
  category,
}: DeleteCategoryModalProps) {
  const { t } = useTranslation();
  const deleteCategory = useDeleteCategory();

  const onConfirm = () => {
    if (!category) return;
    deleteCategory.mutate(category.id, {
      onSuccess: () => onOpenChange(false),
    });
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      // помилку скидаємо, коли модалка вже зникла, інакше вона стрибне по висоті під час анімації
      onOpenChangeComplete={(isOpen) => !isOpen && deleteCategory.reset()}
      variant="destructive"
      title={t("categories.delete.title", { name: category?.name })}
      confirmText={t("common.delete")}
      onConfirm={onConfirm}
      confirmDisabled={deleteCategory.isPending}
    >
      <div className="flex flex-col gap-3">
        <InfoNote title={t("common.irreversible")} className="bg-cream">
          {t("categories.delete.warning")}
        </InfoNote>
        {deleteCategory.error && (
          <FieldError
            errors={[{ message: getErrorMessage(deleteCategory.error) }]}
          />
        )}
      </div>
    </Modal>
  );
}

export { DeleteCategoryModal };
export type { DeleteCategoryModalProps };

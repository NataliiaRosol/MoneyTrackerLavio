import { useState } from "react";
import { Search } from "lucide-react";
import {
  CategoriesGrid,
  CategoryFormModal,
  DeleteCategoryModal,
  useCategories,
  type Category,
} from "@/features/categories";
import { ErrorState, InfoNote, Input, Loader, PageHeader } from "@/shared/ui";
import { useTranslation } from "react-i18next";

type CategoryModalState = { open: boolean; category: Category | null };

const normalize = (text: string) => text.trim().toLocaleLowerCase("uk");

function CategoriesPage() {
  const { t } = useTranslation();
  const { data: categories, error, refetch, isFetching } = useCategories();
  const [search, setSearch] = useState("");
  const [formModal, setFormModal] = useState<CategoryModalState>({
    open: false,
    category: null,
  });
  const [deleteModal, setDeleteModal] = useState<CategoryModalState>({
    open: false,
    category: null,
  });

  const openCreate = () => setFormModal({ open: true, category: null });
  const openEdit = (category: Category) =>
    setFormModal({ open: true, category });
  const onFormOpenChange = (open: boolean) =>
    setFormModal((prev) => ({ ...prev, open }));

  const openDelete = (category: Category) =>
    setDeleteModal({ open: true, category });
  const onDeleteOpenChange = (open: boolean) =>
    setDeleteModal((prev) => ({ ...prev, open }));

  // категорії приходять одним списком, тож шукаємо на клієнті
  const query = normalize(search);
  const visibleCategories = query
    ? categories?.filter((category) => normalize(category.name).includes(query))
    : categories;

  return (
    <div>
      <PageHeader
        title={t("categories.page.title")}
        subtitle={t("categories.page.subtitle")}
        actionText={t("categories.page.create")}
        onAction={openCreate}
      />

      <div className="mx-(--page-gutter) mb-(--page-y) flex flex-col gap-5">
        <InfoNote>{t("categories.page.sharedNote")}</InfoNote>

        <div className="max-w-md">
          <Input
            label={t("common.search")}
            type="search"
            placeholder={t("categories.page.searchPlaceholder")}
            maxLength={100}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            suffix={<Search className="size-4" />}
          />
        </div>

        {/* помилка — лише коли даних немає: невдалий фоновий перезапит лишає попередній список */}
        {!categories ? (
          error ? (
            <ErrorState
              title={t("categories.loadFailed")}
              error={error}
              onRetry={refetch}
              retrying={isFetching}
            />
          ) : (
            <Loader />
          )
        ) : (
          <CategoriesGrid
            categories={visibleCategories}
            emptyText={
              query
                ? t("categories.page.notFound", { query: search.trim() })
                : t("categories.page.empty")
            }
            onEdit={openEdit}
            onDelete={openDelete}
          />
        )}
      </div>

      <CategoryFormModal
        open={formModal.open}
        onOpenChange={onFormOpenChange}
        category={formModal.category}
      />

      <DeleteCategoryModal
        open={deleteModal.open}
        onOpenChange={onDeleteOpenChange}
        category={deleteModal.category}
      />
    </div>
  );
}

export default CategoriesPage;

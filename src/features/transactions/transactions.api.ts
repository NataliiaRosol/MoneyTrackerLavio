import type { Currency } from "@/features/accounts";
import type { CategoryType } from "@/features/categories";
import {
  api,
  type ApiResponse,
  type PaginatedResponse,
  type PaginationMeta,
} from "@/shared/api";

export type Transaction = {
  id: string;
  accountId: string;
  categoryId: string;
  // null, якщо автора видалено: тоді змінювати транзакцію може лише власник рахунку
  authorId: string | null;
  // завжди додатна: дохід це чи витрата, визначає тип категорії
  amount: string;
  // "YYYY-MM-DD" бекенд віддає як північ UTC
  date: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  account: {
    id: string;
    name: string;
    currency: Currency;
    icon: string | null;
    color: string | null;
  };
  category: {
    id: string;
    name: string;
    type: CategoryType;
    icon: string | null;
    color: string | null;
  };
  // хто додав; email бекенд тут не віддає
  author: { id: string; name: string | null; avatarUrl: string | null } | null;
};

// дзеркало TRANSACTION_SORTS з бекенду
export const TRANSACTION_SORTS = ["date_desc", "date_asc"] as const;

export type TransactionSort = (typeof TRANSACTION_SORTS)[number];

// усі діапазони включні, дати у форматі "YYYY-MM-DD"
export type ListTransactionsParams = {
  accountIds?: string[];
  categoryIds?: string[];
  type?: CategoryType;
  from?: string;
  to?: string;
  search?: string;
  minAmount?: string;
  maxAmount?: string;
  // за замовчуванням бекенд віддає від нових до старих (date_desc)
  sort?: TransactionSort;
  page?: number;
  // бекенд дозволяє до 100, за замовчуванням 20
  limit?: number;
};

export type CreateTransactionInput = {
  // неархівний рахунок, де юзер власник чи EDITOR, інакше бекенд відповість 404 / 403 / 400
  accountId: string;
  // категорія власника рахунку; дохід це чи витрата, визначає її тип
  categoryId: string;
  // додатна, до 15 цифр і 4 знаків після крапки
  amount: string;
  // "YYYY-MM-DD"
  date: string;
  description?: string;
};

// PATCH шле лише змінені поля; порожній опис (null) бекенд прибирає
export type UpdateTransactionInput = Partial<
  Omit<CreateTransactionInput, "description">
> & {
  description?: string | null;
};

export type TransactionsPage = {
  items: Transaction[];
  meta: PaginationMeta;
};

export const transactionsApi = {
  list: ({ accountIds, categoryIds, ...params }: ListTransactionsParams = {}) =>
    api
      .get<PaginatedResponse<Transaction>>("/transactions", {
        // масиви бекенд чекає через кому, а не axios-овим accountIds[]=
        params: {
          ...params,
          accountIds: accountIds?.join(","),
          categoryIds: categoryIds?.join(","),
        },
      })
      .then(({ data }): TransactionsPage => ({
        items: data.data,
        meta: data.meta,
      })),

  // лише з рахунку, до якого юзер має доступ, інакше 404 TRANSACTION_NOT_FOUND
  get: (id: string) =>
    api
      .get<ApiResponse<Transaction>>(`/transactions/${id}`)
      .then(({ data }) => data.data),

  create: (input: CreateTransactionInput) =>
    api
      .post<ApiResponse<Transaction>>("/transactions", input)
      .then(({ data }) => data.data),

  update: (id: string, input: UpdateTransactionInput) =>
    api
      .patch<ApiResponse<Transaction>>(`/transactions/${id}`, input)
      .then(({ data }) => data.data),

  remove: (id: string) =>
    api.delete(`/transactions/${id}`).then(() => undefined),
};

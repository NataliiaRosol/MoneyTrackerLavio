// Кореневі ключі кешу. Фічі оновлюють кеш одна одної (у транзакціях лежать назви рахунків і категорій,
// у запрошеннях — рахунків), тож ключі живуть тут: інакше фічі імпортували б одна одну по колу
export const queryKeys = {
  me: ["auth", "me"],
  accounts: ["accounts"],
  transactions: ["transactions"],
  categories: ["categories"],
  invitations: ["invitations"],
  members: ["members"],
  rates: ["rates"],
} as const;

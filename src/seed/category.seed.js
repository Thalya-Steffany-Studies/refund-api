import { Category } from '../models/category.model.js';

const DEFAULT_CATEGORIES = ['Alimentação', 'Hospedagem', 'Transporte', 'Serviços', 'Outros'];

export const seedCategories = async () => {
  await Category.bulkWrite(
    DEFAULT_CATEGORIES.map((name) => ({
      updateOne: {
        filter: { name },
        update: { $setOnInsert: { name } },
        upsert: true
      }
    }))
  );
};

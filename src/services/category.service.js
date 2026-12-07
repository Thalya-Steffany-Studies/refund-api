import { Category } from '../models/category.model.js';

export const findCategoryById = (categoryId) => Category.findById(categoryId);

export const findAllCategories = () => Category.find().select('_id name').sort({ name: 1 });

import { ServiceCategory } from '../models/ServiceCategory.js';
import { Service } from '../models/Service.js';

// Helper to slugify string
function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-');
}

export const defaultCategories = [
  {
    name: 'Design & Creative',
    slug: 'design-creative',
    tagline: 'Build memorable brands and experiences.',
    icon: 'design',
    bannerImage: '/banners/category-design.jpg',
    order: 0,
    isActive: true,
  },
  {
    name: 'Development & Technology',
    slug: 'development-technology',
    tagline: 'Build powerful digital solutions.',
    icon: 'code',
    bannerImage: '/banners/category-development.jpg',
    order: 1,
    isActive: true,
  },
  {
    name: 'Digital Marketing',
    slug: 'digital-marketing',
    tagline: 'Reach audiences and drive growth.',
    icon: 'growth',
    bannerImage: '/banners/category-marketing.jpg',
    order: 2,
    isActive: true,
  },
  {
    name: 'Business IT Solutions',
    slug: 'business-it-solutions',
    tagline: 'Keep your business connected and productive.',
    icon: 'it',
    bannerImage: '/banners/category-it.jpg',
    order: 3,
    isActive: true,
  },
];

const LEGACY_CATEGORY_MAP = {
  'Development & Digital Products': 'Development & Technology',
  'Marketing & Growth': 'Digital Marketing',
};

/**
 * @desc Get all service categories
 * @route GET /api/categories
 * @access Public
 */
export const getAllCategories = async (req, res) => {
  try {
    const showAll = req.query.all === 'true';
    const query = showAll ? {} : { isActive: true };
    let categories = await ServiceCategory.find(query).sort({ order: 1, createdAt: 1 });

    // Auto-seed default categories if database is empty
    if (categories.length === 0) {
      console.log('No service categories found in database. Auto-seeding default categories...');
      categories = await ServiceCategory.insertMany(defaultCategories);
      return res.status(200).json({
        success: true,
        count: categories.length,
        categories,
      });
    }

    // Migrate legacy category names & ensure all default 4 categories exist
    let mutated = false;
    for (const cat of categories) {
      const mappedName = LEGACY_CATEGORY_MAP[cat.name];
      if (mappedName) {
        const defaultDef = defaultCategories.find((d) => d.name === mappedName);
        const alreadyExists = await ServiceCategory.findOne({ name: mappedName });
        if (!alreadyExists && defaultDef) {
          await ServiceCategory.findByIdAndUpdate(cat._id, {
            $set: {
              name: defaultDef.name,
              slug: defaultDef.slug,
              tagline: defaultDef.tagline,
              icon: defaultDef.icon,
              bannerImage: cat.bannerImage || defaultDef.bannerImage,
              order: defaultDef.order,
            },
          });
          await Service.updateMany(
            { category: cat.name },
            { $set: { category: defaultDef.name } }
          );
          mutated = true;
        }
      } else {
        const defaultDef = defaultCategories.find((d) => d.name === cat.name);
        if (defaultDef) {
          const patch = {};
          if (cat.tagline !== defaultDef.tagline) patch.tagline = defaultDef.tagline;
          if (cat.order !== defaultDef.order) patch.order = defaultDef.order;
          if (!cat.bannerImage && defaultDef.bannerImage) patch.bannerImage = defaultDef.bannerImage;
          if (!cat.icon && defaultDef.icon) patch.icon = defaultDef.icon;
          if (Object.keys(patch).length > 0) {
            await ServiceCategory.findByIdAndUpdate(cat._id, { $set: patch });
            mutated = true;
          }
        }
      }
    }

    const allStored = await ServiceCategory.find().select('name slug');
    const storedNames = new Set(allStored.map((c) => c.name));
    const storedSlugs = new Set(allStored.map((c) => c.slug));
    const missingCats = defaultCategories.filter(
      (dc) => !storedNames.has(dc.name) && !storedSlugs.has(dc.slug)
    );
    if (missingCats.length > 0) {
      await ServiceCategory.insertMany(missingCats);
      mutated = true;
    }

    if (mutated) {
      categories = await ServiceCategory.find(query).sort({ order: 1, createdAt: 1 });
    }

    return res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve categories.',
      error: error.message,
    });
  }
};

/**
 * @desc Create a new category
 * @route POST /api/categories
 * @access Private (Admin)
 */
export const createCategory = async (req, res) => {
  try {
    const { name, tagline, icon, bannerImage, order, isActive } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required.',
      });
    }

    const trimmedName = name.trim();
    let slug = req.body.slug ? slugify(req.body.slug) : slugify(trimmedName);

    // Ensure uniqueness
    const existing = await ServiceCategory.findOne({
      $or: [{ name: trimmedName }, { slug }],
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: `Category "${trimmedName}" or slug "${slug}" already exists.`,
      });
    }

    const category = await ServiceCategory.create({
      name: trimmedName,
      slug,
      tagline: (tagline || '').trim(),
      icon: icon || 'grid',
      bannerImage: (bannerImage || '').trim(),
      order: order !== undefined ? Number(order) : 99,
      isActive: isActive !== undefined ? isActive : true,
    });

    return res.status(201).json({
      success: true,
      message: 'Category created successfully.',
      category,
    });
  } catch (error) {
    console.error('Error creating category:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create category.',
      error: error.message,
    });
  }
};

/**
 * @desc Update a category
 * @route PUT /api/categories/:id
 * @access Private (Admin)
 */
export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, tagline, icon, bannerImage, order, isActive } = req.body;

    const oldCategory = await ServiceCategory.findById(id);
    if (!oldCategory) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.',
      });
    }

    const oldName = oldCategory.name;
    const updates = {};

    if (name !== undefined) {
      updates.name = name.trim();
      updates.slug = slugify(name);
    }
    if (tagline !== undefined) updates.tagline = tagline.trim();
    if (icon !== undefined) updates.icon = icon;
    if (bannerImage !== undefined) updates.bannerImage = String(bannerImage).trim();
    if (order !== undefined) updates.order = Number(order);
    if (isActive !== undefined) updates.isActive = Boolean(isActive);

    const updated = await ServiceCategory.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    // If category name changed, update all services assigned to this category
    if (updates.name && updates.name !== oldName) {
      await Service.updateMany(
        { category: oldName },
        { $set: { category: updates.name } }
      );
    }

    return res.status(200).json({
      success: true,
      message: 'Category updated successfully.',
      category: updated,
    });
  } catch (error) {
    console.error('Error updating category:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update category.',
      error: error.message,
    });
  }
};

/**
 * @desc Delete a category
 * @route DELETE /api/categories/:id
 * @access Private (Admin)
 */
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await ServiceCategory.findByIdAndDelete(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: `Category "${category.name}" deleted successfully.`,
    });
  } catch (error) {
    console.error('Error deleting category:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete category.',
      error: error.message,
    });
  }
};


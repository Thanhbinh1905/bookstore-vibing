var Categories = require("../models/categoriesModel");

function categoryPayload(req) {
  return {
    name: req.body.name,
    slug: req.body.slug,
    description: req.body.description || "",
    parentId: req.body.parentId || null,
    ancestors: req.body.ancestors || [],
    level: Number(req.body.level || 0),
    sortOrder: Number(req.body.sortOrder || 0),
    isActive: req.body.isActive !== false,
    isPublic: req.body.isPublic !== false,
    image: req.body.image || "",
    seo: req.body.seo || {},
    metadata: req.body.metadata || {},
  };
}

exports.list_categories = async function (req, res, next) {
  try {
    const query = req.admin ? {} : { isActive: true, isPublic: true };
    const categories = await Categories.find(query).sort({ sortOrder: 1, name: 1 });
    res.json(categories);
  } catch (err) {
    next(err);
  }
};

exports.add_category = async function (req, res, next) {
  try {
    const category = await Categories.create(categoryPayload(req));
    res.status(201).json(category);
  } catch (err) {
    next(err);
  }
};

exports.modify_category = async function (req, res, next) {
  try {
    const category = await Categories.findByIdAndUpdate(req.params.id, categoryPayload(req), { new: true });
    if (!category) return res.status(404).json({ message: "Category not found" });
    res.json(category);
  } catch (err) {
    next(err);
  }
};

exports.delete_category = async function (req, res, next) {
  try {
    const category = await Categories.findByIdAndUpdate(req.params.id, { isActive: false, isPublic: false }, { new: true });
    if (!category) return res.status(404).json({ message: "Category not found" });
    res.json({ deleteCategory: "success" });
  } catch (err) {
    next(err);
  }
};

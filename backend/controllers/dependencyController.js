
const Dependency = require("../models/Dependency");
const Project = require("../models/Project");

// CREATE DEPENDENCY
const createDependency = async (req, res) => {
  try {
    const {
      project,
      name,
      version,
      latestVersion,
      packageManager,
      riskLevel,
      notes
    } = req.body;

    if (!project || !name || !version) {
      return res.status(400).json({
        message: "Project, dependency name and version are required"
      });
    }

    const existingProject = await Project.findOne({
      _id: project,
      owner: req.user.userId
    });

    if (!existingProject) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    const dependency = await Dependency.create({
      project,
      name: name.trim(),
      version: version.trim(),
      latestVersion,
      packageManager,
      riskLevel,
      notes
    });

    res.status(201).json({
      message: "Dependency added successfully",
      dependency
    });

  } catch (error) {
    console.error("Create dependency error:", error.message);
    res.status(500).json({
      message: "Failed to add dependency"
    });
  }
};

// GET ALL DEPENDENCIES FOR A PROJECT
const getDependencies = async (req, res) => {
  try {
    const existingProject = await Project.findOne({
      _id: req.params.projectId,
      owner: req.user.userId
    });

    if (!existingProject) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    const dependencies = await Dependency.find({
      project: req.params.projectId
    }).sort({ createdAt: -1 });

    res.status(200).json({
      count: dependencies.length,
      dependencies
    });

  } catch (error) {
    console.error("Get dependencies error:", error.message);
    res.status(500).json({
      message: "Failed to fetch dependencies"
    });
  }
};

// UPDATE DEPENDENCY
const updateDependency = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "version",
      "latestVersion",
      "packageManager",
      "riskLevel",
      "notes"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.name !== undefined) {
      if (typeof updates.name !== "string" || !updates.name.trim()) {
        return res.status(400).json({
          message: "Dependency name cannot be empty"
        });
      }
      updates.name = updates.name.trim();
    }

    if (updates.version !== undefined) {
      if (typeof updates.version !== "string" || !updates.version.trim()) {
        return res.status(400).json({
          message: "Dependency version cannot be empty"
        });
      }
      updates.version = updates.version.trim();
    }

    const dependency = await Dependency.findById(req.params.id);

    if (!dependency) {
      return res.status(404).json({
        message: "Dependency not found"
      });
    }

    const existingProject = await Project.findOne({
      _id: dependency.project,
      owner: req.user.userId
    });

    if (!existingProject) {
      return res.status(404).json({
        message: "Dependency not found"
      });
    }

    Object.assign(dependency, updates);
    await dependency.save();

    res.status(200).json({
      message: "Dependency updated successfully",
      dependency
    });

  } catch (error) {
    console.error("Update dependency error:", error.message);
    res.status(500).json({
      message: "Failed to update dependency"
    });
  }
};

// DELETE DEPENDENCY
const deleteDependency = async (req, res) => {
  try {
    const dependency = await Dependency.findById(req.params.id);

    if (!dependency) {
      return res.status(404).json({
        message: "Dependency not found"
      });
    }

    const existingProject = await Project.findOne({
      _id: dependency.project,
      owner: req.user.userId
    });

    if (!existingProject) {
      return res.status(404).json({
        message: "Dependency not found"
      });
    }

    await Dependency.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Dependency deleted successfully"
    });

  } catch (error) {
    console.error("Delete dependency error:", error.message);
    res.status(500).json({
      message: "Failed to delete dependency"
    });
  }
};

module.exports = {
  createDependency,
  getDependencies,
  updateDependency,
  deleteDependency
};

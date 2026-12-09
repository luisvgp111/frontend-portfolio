import { useState } from "react";
import {
  createProject,
  createTechnology,
  deleteProject,
  deleteTechnology,
  updateProject,
  updateTechnology,
} from "../services/portfolioService";
import "./AdminPanel.css";

const INITIAL_PROJECT = {
  title: "",
  description: "",
  repoUrl: "",
  demoUrl: "",
  imageUrl: "",
  technologyIds: [],
};

const INITIAL_TECH = {
  name: "",
  category: "",
};

const TABS = [
  { id: "new-project", label: "+ Proyecto" },
  { id: "new-tech", label: "+ Tecnología" },
  { id: "projects", label: "Proyectos" },
  { id: "technologies", label: "Tecnologías" },
];

function getTechId(tech) {
  return tech?.id ?? tech?._id ?? tech?.name;
}

function getTechLabel(tech) {
  return typeof tech === "string" ? tech : tech?.name || String(getTechId(tech));
}

function normalizeTechIds(rawIds) {
  if (!Array.isArray(rawIds)) return [];
  return rawIds.map((id) => (typeof id === "object" && id !== null ? getTechId(id) : id));
}

function extractProjectTechIds(project) {
  if (Array.isArray(project.technologyIds)) {
    return normalizeTechIds(project.technologyIds);
  }
  if (Array.isArray(project.technologies)) {
    return normalizeTechIds(project.technologies);
  }
  const singleId =
    project.technologyId ?? project.technology_id ?? project.technology?.id;
  return singleId !== undefined && singleId !== null && singleId !== ""
    ? [singleId]
    : [];
}

function serializeTechIds(ids) {
  return ids.map((id) => {
    const num = Number(id);
    return Number.isNaN(num) ? id : num;
  });
}

export function AdminPanel({
  projects = [],
  technologies = [],
  onSuccess,
  onClose,
}) {
  const [apiKey, setApiKey] = useState("");
  const [activeTab, setActiveTab] = useState("new-project");
  const [isClosing, setIsClosing] = useState(false);

  const [projectForm, setProjectForm] = useState(INITIAL_PROJECT);
  const [techForm, setTechForm] = useState(INITIAL_TECH);
  const [editingItem, setEditingItem] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const activeIndex = TABS.findIndex((tab) => tab.id === activeTab);

  function requestClose() {
    if (isClosing) return;
    setIsClosing(true);
    window.setTimeout(() => {
      if (onClose) onClose();
    }, 200);
  }

  function handleBackdropMouseDown(e) {
    if (e.target === e.currentTarget) {
      requestClose();
    }
  }

  function validateApiKey() {
    if (!apiKey.trim()) {
      setFeedback({ type: "error", text: "Ingresa tu API Key administrativa." });
      return false;
    }
    return true;
  }

  function handleProjectChange(e) {
    const { name, value } = e.target;
    setProjectForm((prev) => ({ ...prev, [name]: value }));
  }

  function toggleNewProjectTech(rawId) {
    const id = String(rawId);
    setProjectForm((prev) => {
      const exists = prev.technologyIds.some((item) => String(item) === id);
      const nextIds = exists
        ? prev.technologyIds.filter((item) => String(item) !== id)
        : [...prev.technologyIds, rawId];
      return { ...prev, technologyIds: nextIds };
    });
  }

  function toggleEditProjectTech(rawId) {
    const id = String(rawId);
    setEditingItem((prev) => {
      if (!prev || prev.type !== "project") return prev;
      const currentIds = prev.data.technologyIds || [];
      const exists = currentIds.some((item) => String(item) === id);
      const nextIds = exists
        ? currentIds.filter((item) => String(item) !== id)
        : [...currentIds, rawId];
      return {
        ...prev,
        data: { ...prev.data, technologyIds: nextIds },
      };
    });
  }

  function handleTechChange(e) {
    const { name, value } = e.target;
    setTechForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleCreateTechnology(e) {
    e.preventDefault();
    setFeedback(null);
    if (!validateApiKey()) return;

    try {
      setSubmitting(true);
      const payload = {
        name: techForm.name.trim(),
        ...(techForm.category.trim() ? { category: techForm.category.trim() } : {}),
      };

      await createTechnology(payload, apiKey.trim());
      setTechForm(INITIAL_TECH);
      setFeedback({ type: "ok", text: "Tecnología guardada en la base de datos." });
      if (onSuccess) onSuccess();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "No se pudo crear la tecnología.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCreateProject(e) {
    e.preventDefault();
    setFeedback(null);
    if (!validateApiKey()) return;

    try {
      setSubmitting(true);
      const payload = {
        title: projectForm.title.trim(),
        description: projectForm.description.trim(),
        ...(projectForm.repoUrl.trim() ? { repoUrl: projectForm.repoUrl.trim() } : {}),
        ...(projectForm.demoUrl.trim() ? { demoUrl: projectForm.demoUrl.trim() } : {}),
        ...(projectForm.imageUrl.trim() ? { imageUrl: projectForm.imageUrl.trim() } : {}),
        technologyIds: serializeTechIds(projectForm.technologyIds),
      };

      await createProject(payload, apiKey.trim());
      setProjectForm(INITIAL_PROJECT);
      setFeedback({ type: "ok", text: "Proyecto creado con sus tecnologías." });
      if (onSuccess) onSuccess();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "No se pudo crear el proyecto.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  function startEditProject(project) {
    const id = project.id ?? project._id;
    setFeedback(null);
    setEditingItem({
      type: "project",
      id,
      data: {
        title: project.title || project.name || "",
        description: project.description || project.summary || "",
        repoUrl: project.repoUrl || project.repo_url || "",
        demoUrl: project.demoUrl || project.demo_url || "",
        imageUrl: project.imageUrl || project.image_url || "",
        technologyIds: extractProjectTechIds(project),
      },
    });
  }

  function startEditTechnology(tech) {
    const id = tech.id ?? tech._id;
    setFeedback(null);
    setEditingItem({
      type: "technology",
      id,
      data: {
        name: typeof tech === "string" ? tech : tech.name || "",
        category: typeof tech === "string" ? "" : tech.category || "",
      },
    });
  }

  function handleEditFieldChange(e) {
    const { name, value } = e.target;
    setEditingItem((prev) =>
      prev ? { ...prev, data: { ...prev.data, [name]: value } } : null
    );
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editingItem) return;
    setFeedback(null);
    if (!validateApiKey()) return;

    try {
      setSubmitting(true);
      if (editingItem.type === "project") {
        const { title, description, repoUrl, demoUrl, imageUrl, technologyIds } =
          editingItem.data;
        const payload = {
          title: title.trim(),
          description: description.trim(),
          repoUrl: repoUrl.trim() || null,
          demoUrl: demoUrl.trim() || null,
          imageUrl: imageUrl.trim() || null,
          technologyIds: serializeTechIds(technologyIds || []),
        };
        await updateProject(editingItem.id, payload, apiKey.trim());
        setFeedback({ type: "ok", text: "Proyecto actualizado." });
      } else {
        const { name, category } = editingItem.data;
        const payload = {
          name: name.trim(),
          category: category.trim() || null,
        };
        await updateTechnology(editingItem.id, payload, apiKey.trim());
        setFeedback({ type: "ok", text: "Tecnología actualizada." });
      }
      setEditingItem(null);
      if (onSuccess) onSuccess();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "No se pudo guardar el cambio.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteProject(project) {
    const id = project.id ?? project._id;
    const label = project.title || project.name || "este proyecto";
    setFeedback(null);
    if (!validateApiKey()) return;
    if (!window.confirm(`¿Eliminar "${label}"?`)) return;

    try {
      setSubmitting(true);
      await deleteProject(id, apiKey.trim());
      if (editingItem?.type === "project" && editingItem.id === id) {
        setEditingItem(null);
      }
      setFeedback({ type: "ok", text: "Proyecto eliminado." });
      if (onSuccess) onSuccess();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "No se pudo eliminar el proyecto.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteTechnology(tech) {
    const id = tech.id ?? tech._id;
    const label = typeof tech === "string" ? tech : tech.name || "esta tecnología";
    setFeedback(null);
    if (!validateApiKey()) return;
    if (!window.confirm(`¿Eliminar "${label}"?`)) return;

    try {
      setSubmitting(true);
      await deleteTechnology(id, apiKey.trim());
      if (editingItem?.type === "technology" && editingItem.id === id) {
        setEditingItem(null);
      }
      setFeedback({ type: "ok", text: "Tecnología eliminada." });
      if (onSuccess) onSuccess();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "No se pudo eliminar la tecnología.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  function renderTechPicker(selectedIds, onToggle) {
    if (technologies.length === 0) {
      return (
        <p className="tech-picker-empty">
          Aún no hay tecnologías creadas. Puedes agregarlas en la pestaña "+ Tecnología".
        </p>
      );
    }

    return (
      <div className="tech-picker" role="group" aria-label="Tecnologías del proyecto">
        {technologies.map((tech, index) => {
          const id = getTechId(tech) ?? index;
          const label = getTechLabel(tech);
          const isSelected = selectedIds.some((item) => String(item) === String(id));

          return (
            <button
              key={id}
              type="button"
              aria-pressed={isSelected}
              className={isSelected ? "tech-chip is-selected" : "tech-chip"}
              onClick={() => onToggle(id)}
            >
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={isClosing ? "admin-backdrop is-closing" : "admin-backdrop"}
      role="dialog"
      aria-modal="true"
      aria-label="Panel de administración"
      onMouseDown={handleBackdropMouseDown}
    >
      <div className={isClosing ? "admin-panel is-closing" : "admin-panel"}>
        <div className="admin-header">
          <h2>Panel Admin</h2>
          <button type="button" onClick={requestClose} className="btn-secondary">
            Cerrar
          </button>
        </div>

        <label className="admin-field">
          <span>API Key</span>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="x-api-key"
            autoComplete="off"
          />
        </label>

        <div className="admin-switch" role="tablist" aria-label="Sección de administración">
          <span
            className="switch-glider"
            aria-hidden="true"
            style={{ transform: `translateX(${activeIndex * 100}%)` }}
          />
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={activeTab === tab.id ? "switch-btn active" : "switch-btn"}
              onClick={() => {
                setActiveTab(tab.id);
                setEditingItem(null);
                setFeedback(null);
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {feedback && (
          <p className={feedback.type === "ok" ? "feedback-ok" : "feedback-error"}>
            {feedback.text}
          </p>
        )}

        <div key={activeTab} className="tab-content-animate">
          {activeTab === "new-project" && (
            <form onSubmit={handleCreateProject} className="admin-form">
              <label className="admin-field field-full">
                <span>Título *</span>
                <input
                  type="text"
                  name="title"
                  value={projectForm.title}
                  onChange={handleProjectChange}
                  required
                />
              </label>

              <div className="admin-field field-full">
                <span>
                  Tecnologías ({projectForm.technologyIds.length} seleccionadas)
                </span>
                {renderTechPicker(projectForm.technologyIds, toggleNewProjectTech)}
              </div>

              <label className="admin-field field-full">
                <span>Descripción *</span>
                <textarea
                  name="description"
                  rows={2}
                  value={projectForm.description}
                  onChange={handleProjectChange}
                  required
                />
              </label>

              <label className="admin-field">
                <span>Repositorio (URL)</span>
                <input
                  type="url"
                  name="repoUrl"
                  value={projectForm.repoUrl}
                  onChange={handleProjectChange}
                  placeholder="https://github.com/..."
                />
              </label>

              <label className="admin-field">
                <span>Demo / Deploy (URL)</span>
                <input
                  type="url"
                  name="demoUrl"
                  value={projectForm.demoUrl}
                  onChange={handleProjectChange}
                  placeholder="https://..."
                />
              </label>

              <label className="admin-field field-full">
                <span>Imagen (URL)</span>
                <input
                  type="url"
                  name="imageUrl"
                  value={projectForm.imageUrl}
                  onChange={handleProjectChange}
                  placeholder="https://res.cloudinary.com/..."
                />
              </label>

              <button type="submit" disabled={submitting} className="btn-primary">
                {submitting ? "Guardando..." : "Guardar proyecto"}
              </button>
            </form>
          )}

          {activeTab === "new-tech" && (
            <form onSubmit={handleCreateTechnology} className="admin-form">
              <label className="admin-field">
                <span>Nombre de la tecnología *</span>
                <input
                  type="text"
                  name="name"
                  value={techForm.name}
                  onChange={handleTechChange}
                  placeholder="Ej. React, PostgreSQL, Docker"
                  required
                />
              </label>

              <label className="admin-field">
                <span>Categoría (opcional)</span>
                <input
                  type="text"
                  name="category"
                  value={techForm.category}
                  onChange={handleTechChange}
                  placeholder="Ej. Frontend, Backend, Base de datos"
                />
              </label>

              <button type="submit" disabled={submitting} className="btn-primary">
                {submitting ? "Guardando..." : "Guardar tecnología"}
              </button>
            </form>
          )}

          {activeTab === "projects" && (
            <div className="manage-section">
              {editingItem?.type === "project" ? (
                <form onSubmit={handleSaveEdit} className="admin-form">
                  <div className="edit-box-head field-full">
                    <strong>Editando proyecto</strong>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setEditingItem(null)}
                    >
                      Cancelar
                    </button>
                  </div>

                  <label className="admin-field field-full">
                    <span>Título *</span>
                    <input
                      type="text"
                      name="title"
                      value={editingItem.data.title}
                      onChange={handleEditFieldChange}
                      required
                    />
                  </label>

                  <div className="admin-field field-full">
                    <span>
                      Tecnologías ({(editingItem.data.technologyIds || []).length}{" "}
                      seleccionadas)
                    </span>
                    {renderTechPicker(
                      editingItem.data.technologyIds || [],
                      toggleEditProjectTech
                    )}
                  </div>

                  <label className="admin-field field-full">
                    <span>Descripción *</span>
                    <textarea
                      name="description"
                      rows={2}
                      value={editingItem.data.description}
                      onChange={handleEditFieldChange}
                      required
                    />
                  </label>

                  <label className="admin-field">
                    <span>Repositorio (URL)</span>
                    <input
                      type="url"
                      name="repoUrl"
                      value={editingItem.data.repoUrl}
                      onChange={handleEditFieldChange}
                    />
                  </label>

                  <label className="admin-field">
                    <span>Demo / Deploy (URL)</span>
                    <input
                      type="url"
                      name="demoUrl"
                      value={editingItem.data.demoUrl}
                      onChange={handleEditFieldChange}
                    />
                  </label>

                  <label className="admin-field field-full">
                    <span>Imagen (URL)</span>
                    <input
                      type="url"
                      name="imageUrl"
                      value={editingItem.data.imageUrl}
                      onChange={handleEditFieldChange}
                    />
                  </label>

                  <button type="submit" disabled={submitting} className="btn-primary">
                    {submitting ? "Actualizando..." : "Guardar cambios"}
                  </button>
                </form>
              ) : projects.length === 0 ? (
                <p className="manage-empty">No hay proyectos registrados.</p>
              ) : (
                <ul className="manage-list manage-list--single">
                  {projects.map((project, index) => {
                    const id = project.id ?? project._id ?? index;
                    return (
                      <li key={id} className="manage-item">
                        <span className="manage-title">
                          {project.title || project.name || "Sin título"}
                        </span>
                        <div className="manage-actions">
                          <button
                            type="button"
                            className="btn-mini"
                            disabled={submitting}
                            onClick={() => startEditProject(project)}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="btn-mini btn-danger"
                            disabled={submitting}
                            onClick={() => handleDeleteProject(project)}
                          >
                            Eliminar
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}

          {activeTab === "technologies" && (
            <div className="manage-section">
              {editingItem?.type === "technology" ? (
                <form onSubmit={handleSaveEdit} className="admin-form">
                  <div className="edit-box-head field-full">
                    <strong>Editando tecnología</strong>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setEditingItem(null)}
                    >
                      Cancelar
                    </button>
                  </div>

                  <label className="admin-field">
                    <span>Nombre *</span>
                    <input
                      type="text"
                      name="name"
                      value={editingItem.data.name}
                      onChange={handleEditFieldChange}
                      required
                    />
                  </label>

                  <label className="admin-field">
                    <span>Categoría</span>
                    <input
                      type="text"
                      name="category"
                      value={editingItem.data.category}
                      onChange={handleEditFieldChange}
                    />
                  </label>

                  <button type="submit" disabled={submitting} className="btn-primary">
                    {submitting ? "Actualizando..." : "Guardar cambios"}
                  </button>
                </form>
              ) : technologies.length === 0 ? (
                <p className="manage-empty">No hay tecnologías registradas.</p>
              ) : (
                <ul className="manage-list manage-list--two-col">
                  {technologies.map((tech, index) => {
                    const id = tech.id ?? tech._id ?? index;
                    const name = typeof tech === "string" ? tech : tech.name;
                    return (
                      <li key={id} className="manage-item">
                        <span className="manage-title">{name}</span>
                        <div className="manage-actions">
                          {typeof tech !== "string" && (
                            <button
                              type="button"
                              className="btn-mini"
                              disabled={submitting}
                              onClick={() => startEditTechnology(tech)}
                            >
                              Editar
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn-mini btn-danger"
                            disabled={submitting}
                            onClick={() => handleDeleteTechnology(tech)}
                          >
                            Eliminar
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
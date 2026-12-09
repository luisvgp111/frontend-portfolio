import { useEffect, useState } from "react";
import { AdminPanel } from "./components/AdminPanel";
import { usePortfolioData } from "./hooks/usePortfolioData";
import "./App.css";

const CONTACT_INFO = {
  email: "luisvgp111@gmail.com",
  phone: "+52 6442264590",
  location: "Ciudad Obregón, Sonora, México",
  cvUrl: "/CV_LUIS_DIEGO_VEGA_PARRA.pdf",
  cvFileName: "CV_Luis_Diego_Vega_Parra.pdf",
  github: "https://github.com/luisvgp111",
};

function getProjectTechs(project, technologies) {
  if (Array.isArray(project.technologies) && project.technologies.length > 0) {
    return project.technologies
      .map((t) => (typeof t === "string" ? t : t.name || t.title || ""))
      .filter(Boolean);
  }

  const rawIds = Array.isArray(project.technologyIds)
    ? project.technologyIds
    : project.technologyId
      ? [project.technologyId]
      : [];

  return rawIds
    .map((id) => {
      const match = technologies.find(
        (tech) => String(tech.id ?? tech._id ?? tech.name) === String(id)
      );
      return match ? match.name : null;
    })
    .filter(Boolean);
}

function truncateText(text = "", maxLength = 115) {
  const clean = text.trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength).trimEnd()}...`;
}

export default function App() {
  const { projects, technologies, loading, error, reload } = usePortfolioData();
  const [selectedProject, setSelectedProject] = useState(null);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "a") {
        e.preventDefault();
        setIsAdminOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSelectedProject(null);
        setIsContactOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const gridLayoutClass =
    projects.length === 1
      ? "projects-grid--single"
      : projects.length === 2
        ? "projects-grid--pair"
        : "projects-grid--grid";

  return (
    <div className="portfolio-page">
      <header className="hero">
        <div className="hero-inner">
          <h1 className="hero-title">Luis Diego Vega Parra</h1>
          <button
            type="button"
            className="btn-contact-cv"
            onClick={() => setIsContactOpen(true)}
          >
            Contacto y CV
          </button>
        </div>
      </header>

      <main className="portfolio-main">
        <p className="about-summary">
          Desarrollo de aplicaciones web y móviles enfocadas en arquitecturas limpias,
          APIs RESTful, bases de datos relacionales e interfaces claras.
        </p>

        <section className="section-head" aria-label="Encabezado de proyectos">
          <h2>Proyectos</h2>
          <p className="section-desc">
            Haz clic en cualquier proyecto para ver su detalle completo.
          </p>
        </section>

        {loading && (
          <div className="state-box">
            <p>Cargando proyectos...</p>
          </div>
        )}

        {!loading && error && (
          <div className="state-box state-box--error">
            <p>No se pudieron cargar los proyectos: {error}</p>
            <button type="button" className="btn-retry" onClick={reload}>
              Reintentar
            </button>
          </div>
        )}

        {!loading && !error && projects.length === 0 && (
          <div className="state-box">
            <p>Aún no hay proyectos publicados.</p>
          </div>
        )}

        {!loading && !error && projects.length > 0 && (
          <div className={`projects-grid ${gridLayoutClass}`}>
            {projects.map((project, index) => {
              const id = project.id ?? project._id ?? index;
              const title = project.title || project.name || "Proyecto sin título";
              const description = project.description || "";
              const imageUrl = project.imageUrl || project.image_url || "";
              const techs = getProjectTechs(project, technologies);

              return (
                <article
                  key={id}
                  className="project-card"
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedProject(project)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedProject(project);
                    }
                  }}
                >
                  <div className="project-banner">
                    {imageUrl ? (
                      <img src={imageUrl} alt={title} loading="lazy" />
                    ) : (
                      <div className="project-banner-placeholder" aria-hidden="true">
                        <span>{title.slice(0, 2).toUpperCase()}</span>
                      </div>
                    )}
                  </div>

                  <div className="project-body">
                    <h3 className="project-title">{title}</h3>
                    <p className="project-description">
                      {truncateText(description, 115)}
                    </p>

                    {techs.length > 0 && (
                      <ul
                        className="project-techs project-techs--bottom"
                        aria-label="Tecnologías usadas"
                      >
                        {techs.map((techName) => (
                          <li key={techName} className="project-tech-tag">
                            {techName}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <section className="stack-section" aria-label="Tecnologías">
          <div className="stack-head">
            <h2>Tecnologías</h2>
            <p className="section-desc">
              Herramientas y lenguajes con los que construyo y despliego software.
            </p>
          </div>

          {technologies.length === 0 ? (
            <p className="stack-empty">Aún no hay tecnologías registradas.</p>
          ) : (
            <ul className="stack-list">
              {technologies.map((tech, index) => {
                const name = typeof tech === "string" ? tech : tech.name;
                const category = typeof tech === "object" ? tech.category : "";
                if (!name) return null;

                return (
                  <li key={tech.id ?? tech._id ?? `${name}-${index}`} className="stack-item">
                    <span className="stack-name">{name}</span>
                    {category && <span className="stack-category">{category}</span>}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </main>

      <footer className="portfolio-footer">
        <p>Luis Diego Vega Parra</p>
      </footer>

      {isContactOpen && (
        <div
          className="detail-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Información de contacto y CV"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setIsContactOpen(false);
          }}
        >
          <div className="detail-modal contact-modal">
            <div className="detail-header">
              <h2>Contacto y CV</h2>
              <button
                type="button"
                className="detail-close"
                onClick={() => setIsContactOpen(false)}
              >
                Cerrar
              </button>
            </div>

            <div className="contact-rows">
              <div className="contact-row">
                <span className="contact-label">Correo (Gmail)</span>
                <a
                  href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                    CONTACT_INFO.email
                  )}`}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="contact-value-link"
                >
                  {CONTACT_INFO.email}
                </a>
              </div>

              {CONTACT_INFO.phone && (
                <div className="contact-row">
                  <span className="contact-label">Teléfono</span>
                  <a
                    href={`tel:${CONTACT_INFO.phone.replace(/\s+/g, "")}`}
                    className="contact-value-link"
                  >
                    {CONTACT_INFO.phone}
                  </a>
                </div>
              )}

              <div className="contact-row">
                <span className="contact-label">Ubicación</span>
                <span className="contact-value">{CONTACT_INFO.location}</span>
              </div>
            </div>

            <div className="detail-links">
              {CONTACT_INFO.cvUrl && (
                <a
                  href={CONTACT_INFO.cvUrl}
                  download={CONTACT_INFO.cvFileName}
                  className="detail-link detail-link--primary"
                >
                  Descargar CV (PDF)
                </a>
              )}
              {CONTACT_INFO.github && (
                <a
                  href={CONTACT_INFO.github}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="detail-link"
                >
                  GitHub
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {selectedProject && (
        <div
          className="detail-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={selectedProject.title || selectedProject.name || "Detalle del proyecto"}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelectedProject(null);
          }}
        >
          <div className="detail-modal">
            <div className="detail-header">
              <h2>
                {selectedProject.title || selectedProject.name || "Proyecto sin título"}
              </h2>
              <button
                type="button"
                className="detail-close"
                onClick={() => setSelectedProject(null)}
              >
                Cerrar
              </button>
            </div>

            {(selectedProject.imageUrl || selectedProject.image_url) && (
              <div className="detail-banner">
                <img
                  src={selectedProject.imageUrl || selectedProject.image_url}
                  alt={selectedProject.title || selectedProject.name || "Proyecto"}
                />
              </div>
            )}

            <p className="detail-description">
              {selectedProject.description || "Sin descripción disponible."}
            </p>

            {getProjectTechs(selectedProject, technologies).length > 0 && (
              <ul className="project-techs" aria-label="Tecnologías del proyecto">
                {getProjectTechs(selectedProject, technologies).map((techName) => (
                  <li key={techName} className="project-tech-tag">
                    {techName}
                  </li>
                ))}
              </ul>
            )}

            {(selectedProject.repoUrl ||
              selectedProject.repo_url ||
              selectedProject.demoUrl ||
              selectedProject.demo_url) && (
                <div className="detail-links">
                  {(selectedProject.repoUrl || selectedProject.repo_url) && (
                    <a
                      href={selectedProject.repoUrl || selectedProject.repo_url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="detail-link"
                    >
                      Repositorio
                    </a>
                  )}
                  {(selectedProject.demoUrl || selectedProject.demo_url) && (
                    <a
                      href={selectedProject.demoUrl || selectedProject.demo_url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="detail-link detail-link--primary"
                    >
                      Demo en vivo
                    </a>
                  )}
                </div>
              )}
          </div>
        </div>
      )}

      {isAdminOpen && (
        <AdminPanel
          projects={projects}
          technologies={technologies}
          onSuccess={reload}
          onClose={() => setIsAdminOpen(false)}
        />
      )}
    </div>
  );
}
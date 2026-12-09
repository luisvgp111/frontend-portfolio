import { useCallback, useEffect, useState } from "react";
import { getProjects, getTechnologies } from "../services/portfolioService";

function normalizeList(payload) {
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.data)) return payload.data;
    if (Array.isArray(payload?.projects)) return payload.projects;
    if (Array.isArray(payload?.technologies)) return payload.technologies;
    return [];
}

function usePortfolioData() {
    const [projects, setProjects] = useState([]);
    const [technologies, setTechnologies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const reload = useCallback(() => {
        setLoading(true);
        setError(null);

        Promise.allSettled([getProjects(), getTechnologies()])
            .then(([projectsRes, technologiesRes]) => {
                if (projectsRes.status === "fulfilled") {
                    setProjects(normalizeList(projectsRes.value));
                } else {
                    setError(
                        projectsRes.reason?.message ||
                            "No se pudo cargar la informacion del portafolio"
                    );
                    return;
                }

                if (technologiesRes.status === "fulfilled") {
                    setTechnologies(normalizeList(technologiesRes.value));
                }
            })
            .catch((err) => {
                setError(err?.message || "No se pudo cargar la informacion del portafolio");
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    useEffect(() => {
        let cancelled = false;

        Promise.allSettled([getProjects(), getTechnologies()])
            .then(([projectsRes, technologiesRes]) => {
                if (cancelled) return;

                if (projectsRes.status === "fulfilled") {
                    setProjects(normalizeList(projectsRes.value));
                    setError(null);
                } else {
                    setError(
                        projectsRes.reason?.message ||
                            "No se pudo cargar la informacion del portafolio"
                    );
                }

                if (technologiesRes.status === "fulfilled") {
                    setTechnologies(normalizeList(technologiesRes.value));
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    setError(err?.message || "No se pudo cargar la informacion del portafolio");
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, []);

    return {
        projects,
        technologies,
        loading,
        error,
        reload,
    };
}

export {
    usePortfolioData,
};
export const teachingCourses = [
  {
    id: "upch-advanced-programming",
    activityId: "upch",
    title: { es: "Programación Avanzada", en: "Advanced Programming" },
    description: { es: "Curso de Ingeniería Informática en la Universidad Peruana Cayetano Heredia.", en: "Computer Engineering course at Universidad Peruana Cayetano Heredia." },
  },
  {
    id: "upch-thesis-development",
    activityId: "upch",
    title: { es: "Desarrollo de Tesis", en: "Thesis Development" },
    description: { es: "Curso universitario dedicado al desarrollo de un trabajo de tesis.", en: "University course on developing a thesis project." },
  },
  {
    id: "upch-nlp",
    activityId: "upch",
    title: { es: "Procesamiento del Lenguaje Natural", en: "Natural Language Processing" },
    description: { es: "Curso de procesamiento del lenguaje natural en la UPCH.", en: "Natural language processing course at UPCH." },
  },
  {
    id: "unmsm-geospatial-programming",
    activityId: "unmsm-teaching",
    title: { es: "Programación geoespacial", en: "Geospatial Programming" },
    description: { es: "Clases y ejercicios de programación aplicada al análisis espacial.", en: "Classes and programming exercises for spatial analysis." },
  },
];

export const semesters = [];
export const teachingMaterials = [
  {
    id: "spatial-programming-repository",
    courseId: "unmsm-geospatial-programming",
    title: { es: "Repositorio del curso", en: "Course repository" },
    href: "https://github.com/ryali93/UNMSM_programacion",
    kind: "repository",
  },
  {
    id: "spatial-reproducibility-guide",
    courseId: "unmsm-geospatial-programming",
    blogSlug: "proyecto-espacial-reproducible",
    kind: "guide",
  },
];

export const advising = [
  {
    id: "upch-saldana-2026",
    year: "2026",
    student: "Sebastian Antonio Saldaña Rodriguez",
    organization: "UPCH",
    institution: "Universidad Peruana Cayetano Heredia",
    title: {
      es: "Sistema predictivo basado en técnicas de machine learning para la detección temprana del riesgo académico y la deserción estudiantil en una universidad peruana",
      en: "A machine learning system for early detection of academic risk and student dropout at a Peruvian university",
    },
    description: {
      es: "Trabajo para el título profesional de Ingeniería Informática. Asesoría compartida con Moises Stevend Meza Rodriguez.",
      en: "Professional degree project in Computer Engineering. Co-advised with Moises Stevend Meza Rodriguez.",
    },
    href: "https://repositorio.upch.edu.pe/entities/publication/aee750aa-5508-49ec-a03e-9e986622f21b",
  },
];

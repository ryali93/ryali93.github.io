import { BookOpen, ChevronDown, ExternalLink, FileCode2, FileText } from "lucide-react";
import { advising, semesters, teachingCourses, teachingMaterials } from "../data/teaching.js";
import { cv, selectActivities } from "../data/cv.js";
import { geocvActivities } from "../data/portfolio.js";
import { findBlogPost } from "../data/blog.js";
import { localized as l } from "../utils/blogContent.js";
import InstitutionLogo from "./InstitutionLogo.jsx";

const institutions = {
  upch: "Universidad Peruana Cayetano Heredia",
  "unmsm-teaching": "Universidad Nacional Mayor de San Marcos",
};

const resources = teachingMaterials.flatMap((item) => {
  if (!item.blogSlug) return [item];
  const post = findBlogPost(item.blogSlug);
  return post ? [{ ...item, href: `#/blog/${encodeURIComponent(post.slug)}`, title: post.title }] : [];
});

function CourseList({ courses, language, showInstitution }) {
  const es = language === "es";
  return (
    <div className="teaching-courses">
      {courses.map((course) => {
        const materials = resources.filter(({ courseId }) => courseId === course.id);
        return <details className="course-detail" key={course.id}>
          <summary>
              <span className="teaching-institution">{showInstitution && <InstitutionLogo organization={geocvActivities.find(({ id }) => id === course.activityId)?.organization} />}<span>{l(course.title, language)}{showInstitution && institutions[course.activityId] && <small>{institutions[course.activityId]}</small>}</span></span>
            <ChevronDown size={17} aria-hidden="true" />
          </summary>
          <div className="course-body">
            {course.description && <p>{l(course.description, language)}</p>}
            {materials.length > 0 && <>
              <h4>{es ? "Materiales" : "Materials"}</h4>
              <ul className="document-links">
                {materials.map((item) => {
                  const Icon = item.kind === "repository" ? FileCode2 : item.kind === "guide" ? BookOpen : FileText;
                  return <li key={item.id}><a href={item.href}><Icon size={16} />{l(item.title, language)}</a></li>;
                })}
              </ul>
            </>}
          </div>
        </details>;
      })}
    </div>
  );
}

export default function TeachingPage({ language }) {
  const es = language === "es";
  const appointments = selectActivities(geocvActivities, cv.teachingIds);
  const scheduledCourseIds = new Set(semesters.flatMap(({ courseIds }) => courseIds));
  return (
    <div className="subpage teaching-page">
      <header className="plain-heading"><h1>{es ? "Docencia" : "Teaching"}</h1></header>
      <nav className="teaching-nav" aria-label={es ? "Índice de docencia" : "Teaching contents"}>
        <a href="#/teaching?section=teaching-semesters">{es ? "Semestres y cursos" : "Semesters and courses"}</a>
        <a href="#/teaching?section=teaching-advising">{es ? "Asesorías" : "Advising"}</a>
      </nav>
      <section className="document-section" id="teaching-semesters">
        <h2>{es ? "Semestres y cursos" : "Semesters and courses"}</h2>
        <div id="teaching-materials">
          {[...semesters].sort((a, b) => b.term.localeCompare(a.term)).map((semester) => (
            <article className="teaching-row" key={semester.term}>
              <h3>{semester.term}</h3>
              <CourseList courses={teachingCourses.filter(({ id }) => semester.courseIds.includes(id))} language={language} showInstitution />
            </article>
          ))}
          {appointments.map((appointment) => {
            const courses = teachingCourses.filter(({ id, activityId }) => activityId === appointment.id && !scheduledCourseIds.has(id));
            return courses.length > 0 && (
              <article className="teaching-row" key={appointment.id}>
                <p className="list-meta">{es ? appointment.period : appointment.periodEn ?? appointment.period}</p>
                <h3 className="teaching-institution"><InstitutionLogo organization={appointment.organization} />{institutions[appointment.id] ?? appointment.organization}</h3>
                <CourseList courses={courses} language={language} />
              </article>
            );
          })}
        </div>
      </section>
      {advising.length > 0 && <section className="document-section" id="teaching-advising">
        <h2>{es ? "Asesorías" : "Advising"}</h2>
        {advising.map((item) => (
          <article className="teaching-row advising-row" key={item.id}>
            <p className="list-meta teaching-institution">{item.organization && <InstitutionLogo organization={item.organization} />}{item.year}{item.institution && ` · ${item.institution}`}</p>
            <h3>{l(item.title, language)}</h3>
            {item.student && <p>{item.student}</p>}
            {item.description && <p>{l(item.description, language)}</p>}
            {item.href && <a href={item.href}>{es ? "Ver ficha en el repositorio" : "View repository record"} <ExternalLink size={14} /></a>}
          </article>
        ))}
      </section>}
    </div>
  );
}

import { useEffect, useState } from "react";
import { ArrowUpRight, Download } from "lucide-react";
import { institutionEntries, institutionLocations } from "../data/careerGeography.js";
import { toGeoJson } from "../data/portfolio.js";
import { siteConfig } from "../data/siteConfig.js";
import InstitutionLogo from "./InstitutionLogo.jsx";
import SpatialMap from "./SpatialMap.jsx";

const geoJsonHref = `data:application/geo+json;charset=utf-8,${encodeURIComponent(JSON.stringify(toGeoJson(institutionLocations), null, 2))}`;

const entries = new Map(institutionLocations.map((site) => [site.id, institutionEntries(site.organization)]));
const sitesByCountry = [
  { label: { es: "España", en: "Spain" }, sites: institutionLocations.filter((site) => site.country === "ES") },
  { label: { es: "Perú", en: "Peru" }, sites: institutionLocations.filter((site) => site.country === "PE") },
];
const fields = {
  experience: { es: "Experiencia", en: "Experience" },
  education: { es: "Formación", en: "Education" },
  teaching: { es: "Docencia", en: "Teaching" },
};

export default function InstitutionMap({ language, targetId }) {
  const [active, setActive] = useState(() => institutionLocations.find((item) => item.id === targetId) ?? institutionLocations[0]);
  const [focusRequest, setFocusRequest] = useState(targetId ? 1 : 0);
  const es = language === "es";

  function select(id) {
    const institution = institutionLocations.find((item) => item.id === id);
    if (institution) {
      setActive(institution);
      setFocusRequest((count) => count + 1);
    }
  }

  useEffect(() => {
    if (targetId) select(targetId);
  }, [targetId]);

  return (
    <div id="geocv" className="geocv-section">
      <p className="institution-map-note">{es ? "Sedes de referencia. Selecciona una institución para ver la formación, la docencia o el trabajo asociado." : "Reference locations. Select an institution to see the education, teaching or work associated with it."}</p>
      <div className="geocv-layout">
        <div className="institution-groups">
          {sitesByCountry.map(({ label, sites }) => (
            <div key={label.en} className="institution-country">
              <h3>{label[language]}</h3>
              <div className="institution-list" role="group" aria-label={label[language]}>
                {sites.map((institution) => (
                  <button key={institution.id} type="button" aria-pressed={active.id === institution.id} onClick={() => select(institution.id)}>
                    <span>{institution.organization}</span>
                    <small>{entries.get(institution.id).length}</small>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="map-shell">
          <div className="map-toolbar">
            <div><strong>{active.organization} · {active.location.label[language]}</strong></div>
            {siteConfig.features.geojsonDownload !== false && <a className="download-link" href={geoJsonHref} download="roy-yali-institutions.geojson"><Download size={16} />GeoJSON</a>}
          </div>
          <SpatialMap activities={institutionLocations} active={active} onSelect={select} focusRequest={focusRequest} language={language} />
          <div className="institution-record">
            <div className="institution-record-heading">
              <InstitutionLogo organization={active.organization} />
              <h3>{active.organization}</h3>
            </div>
            <ul aria-live="polite">
              {entries.get(active.id).map((entry) => (
                <li key={entry.id}>
                  <span>{fields[entry.kind][language]} · {language === "en" ? entry.periodEn ?? entry.period : entry.period}</span>
                  <a href={entry.href}>{language === "en" ? entry.titleEn ?? entry.title : entry.title}<ArrowUpRight size={14} aria-hidden="true" /></a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

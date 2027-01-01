import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";

import { ApiRequestError, type MeResponse } from "../api/auth";
import { fetchResources, type Resource } from "../api/resources";
import { ResourceEditorModal } from "../components/ResourceEditorModal";
import {
  AccessDenied,
  Button,
  ErrorState,
  Eyebrow,
  EventDateBlock,
  PageHeader,
  PageShell,
  PortalCard,
  PrimaryExternalButton,
  Spinner,
} from "../components/ui";
import { resolvePortalLinks } from "../utils/portalLinks";
import {
  formatExamDateShort,
  formatExamTimeRange,
  resolveExamUrl,
  scheduledExamsFromToday,
} from "../utils/examSchedule";
import styles from "../components/ui.module.css";

export function AcademicDrivePage() {
  const me = useOutletContext<MeResponse | null>();
  const canManage = Boolean(me?.permissions.includes("manage_academic_resources"));

  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [membershipRequired, setMembershipRequired] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingResource, setEditingResource] = useState<Resource | null>(null);

  function reloadResources() {
    setLoading(true);
    setMembershipRequired(false);
    setError(null);
    return fetchResources("academic")
      .then((data) => setResources(data.items))
      .catch((err: unknown) => {
        if (err instanceof ApiRequestError && err.code === "MEMBERSHIP_REQUIRED") {
          setMembershipRequired(true);
          return;
        }
        setError(err instanceof Error ? err.message : "Could not load resources.");
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    void reloadResources();
  }, []);

  const academicDriveUrl = useMemo(() => {
    const links = resolvePortalLinks(resources, []);
    return links.academicDrive;
  }, [resources]);

  const upcomingExams = useMemo(() => scheduledExamsFromToday(), []);

  if (loading) {
    return (
      <PageShell>
        <Spinner />
      </PageShell>
    );
  }

  if (membershipRequired) {
    return (
      <PageShell>
        <PageHeader
          kicker="DISCOVER"
          title="Academic Drive"
          subtitle="A curated front door to the official Academic Drive."
        />
        <AccessDenied
          title="Membership renewal required"
          message="Renew your membership to access the Academic Drive."
          showRenewalLink
        />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHeader
        kicker="DISCOVER"
        title="Academic Drive"
        subtitle="A curated front door to the official Academic Drive."
        actions={
          canManage ? (
            <Button
              type="button"
              onClick={() => {
                setEditingResource(null);
                setEditorOpen(true);
              }}
            >
              + Add resource
            </Button>
          ) : undefined
        }
      />

      {error ? <ErrorState message={error} /> : null}

      <section className={styles.academicDriveFeatured} aria-label="Official Academic Drive">
        <h2 className={styles.academicDriveFeaturedTitle}>Official Academic Google Drive</h2>
        <p className={styles.academicDriveFeaturedBody}>
          Course reviewers, samplex, and shared materials live in the official drive. Open it
          directly when you need the full folder tree.
        </p>
        <PrimaryExternalButton href={academicDriveUrl}>Open Full Academic Drive</PrimaryExternalButton>
      </section>

      <section className={`${styles.academicDriveSection} ${styles.academicDriveStudyNext}`}>
        <Eyebrow>EXAM SCHEDULE</Eyebrow>
        <h2 className={styles.dashboardSectionTitle}>Upcoming exams</h2>
        <PortalCard className={styles.academicDriveStudyPanel}>
          {upcomingExams.length === 0 ? (
            <p className={styles.academicDriveStudyEmpty}>No upcoming exams on the schedule.</p>
          ) : (
            <ul className={styles.academicDriveStudyList}>
              {upcomingExams.map((exam) => {
                const timeLabel = formatExamTimeRange(exam.startTime, exam.endTime);
                const dateLabel = formatExamDateShort(exam.date);
                const href = resolveExamUrl(exam, academicDriveUrl);
                const metaParts = [dateLabel, timeLabel].filter(Boolean);
                return (
                  <li
                    key={`${exam.courseCode}-${exam.date}-${exam.examName}`}
                    className={styles.academicDriveStudyRow}
                  >
                    <EventDateBlock isoDate={exam.date} variant="agenda" />
                    <div className={styles.academicDriveStudyRowBody}>
                      <p className={styles.academicDriveStudyCourse}>{exam.courseCode}</p>
                      <p className={styles.academicDriveStudyTitle}>{exam.examName}</p>
                      {metaParts.length > 0 ? (
                        <p className={styles.academicDriveStudyMeta}>{metaParts.join(" · ")}</p>
                      ) : null}
                    </div>
                    {href ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        className={styles.academicDriveStudyLink}
                      >
                        Materials
                      </a>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </PortalCard>
      </section>

      <ResourceEditorModal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        onSaved={() => void reloadResources()}
        scope="academic"
        divisionId={null}
        resource={editingResource}
      />
    </PageShell>
  );
}
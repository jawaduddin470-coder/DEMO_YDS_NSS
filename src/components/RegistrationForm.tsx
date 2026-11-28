import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Info,
  Users,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { submitTeamApplication } from '@/functions/public';
import { YDS_CONFIG } from '@/config/yds';
import type { MemberDetail, TeamLeader } from '@/types/yds';
import { RegistrationSuccess } from '@/components/RegistrationSuccess';

const YEAR_OPTIONS = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  'Postgraduate',
  'Others',
] as const;

const STRONGEST_AREAS_OPTIONS = [
  'Public Speaking',
  'Parliamentary Debate',
  'Research',
  'Policy Formulation',
  'Crisis Management & Negotiation',
  'Leadership & Strategy',
] as const;

const FORM_STEPS = [
  { num: 1, short: 'Identity', title: 'Team Identity' },
  { num: 2, short: 'Leader', title: 'Member 1 · Leader' },
  { num: 3, short: 'Members', title: 'Members 2–5' },
  { num: 4, short: 'Agenda', title: 'Experience & Agenda' },
  { num: 5, short: 'Submit', title: 'Declarations' },
] as const;

interface RegistrationFormProps {
  selectedTableId?: string | null;
  registrationDeadlineOverride?: string | null;
  previewMode?: boolean;
}

export function RegistrationForm({
  selectedTableId,
  registrationDeadlineOverride,
  previewMode = false,
}: RegistrationFormProps) {
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Step 1: Temporary Team & Contact Email
  const [temporaryTeamName, setTemporaryTeamName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');

  // Step 2: Team Leader
  const [leader, setLeader] = useState<TeamLeader>({
    fullName: '',
    email: '',
    contactNumber: '',
    collegeName: '',
    yearOfStudy: '1st Year',
    yearOfStudyOther: '',
    courseBranch: '',
  });

  // Step 3: Members 2, 3, 4, 5
  const [members, setMembers] = useState<[MemberDetail, MemberDetail, MemberDetail, MemberDetail]>([
    { fullName: '', contactNumber: '', email: '', college: '', yearOfStudy: '1st Year' },
    { fullName: '', contactNumber: '', email: '', college: '', yearOfStudy: '1st Year' },
    { fullName: '', contactNumber: '', email: '', college: '', yearOfStudy: '1st Year' },
    { fullName: '', contactNumber: '', email: '', college: '', yearOfStudy: '1st Year' },
  ]);

  // Step 4: Experience & Political Agenda
  const [hasNssMjcetMun, setHasNssMjcetMun] = useState<boolean | null>(null);
  const [munEventDetails, setMunEventDetails] = useState('');
  const [strongestAreas, setStrongestAreas] = useState<string[]>([]);
  const [politicalAgenda, setPoliticalAgenda] = useState('');

  // Step 5: Recommendation & Declarations
  const [hasRecommendation, setHasRecommendation] = useState<boolean | null>(null);
  const [recommenderName, setRecommenderName] = useState('');
  const [teamDeclaration, setTeamDeclaration] = useState(false);
  const [teamLeaderConfirmation, setTeamLeaderConfirmation] = useState(false);

  // States
  const [submitting, setSubmitting] = useState(false);
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);
  const [submittedTeamName, setSubmittedTeamName] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');

  const updateMember = (index: 0 | 1 | 2 | 3, field: keyof MemberDetail, val: string) => {
    setMembers((prev) => {
      const copy = [...prev] as [MemberDetail, MemberDetail, MemberDetail, MemberDetail];
      copy[index] = { ...copy[index], [field]: val };
      return copy;
    });
  };

  const toggleStrongestArea = (area: string) => {
    setStrongestAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area],
    );
  };

  const validateFields = (upToStep?: number): { valid: boolean; firstFailedStep: number } => {
    const err: Record<string, string> = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    let firstFailedStep = 0;

    const markError = (step: number, key: string, msg: string) => {
      err[key] = msg;
      if (firstFailedStep === 0 || step < firstFailedStep) {
        firstFailedStep = step;
      }
    };

    // Step 1
    if (!upToStep || upToStep === 1) {
      if (!temporaryTeamName.trim()) {
        markError(1, 'temporaryTeamName', 'Temporary team name is required.');
      }
      if (!applicantEmail.trim() || !emailRegex.test(applicantEmail.trim())) {
        markError(1, 'applicantEmail', 'A valid application email is required.');
      }
    }

    // Step 2
    if (!upToStep || upToStep === 2) {
      if (!leader.fullName.trim()) markError(2, 'leaderName', 'Team Leader full name is required.');
      if (!leader.email.trim() || !emailRegex.test(leader.email.trim())) {
        markError(2, 'leaderEmail', 'A valid Team Leader email is required.');
      }
      if (!leader.contactNumber.trim() || leader.contactNumber.trim().length < 8) {
        markError(2, 'leaderPhone', 'A valid contact number is required.');
      }
      if (!leader.collegeName.trim()) markError(2, 'leaderCollege', 'College name is required.');
      if (leader.yearOfStudy === 'Others' && !leader.yearOfStudyOther?.trim()) {
        markError(2, 'leaderYearOther', 'Please specify your year/category.');
      }
    }

    // Step 3
    if (!upToStep || upToStep === 3) {
      members.forEach((m, idx) => {
        const num = idx + 2;
        if (!m.fullName.trim()) {
          markError(3, `member_${num}_name`, `Team Member ${num} full name is required.`);
        }
        if (!m.contactNumber.trim() || m.contactNumber.trim().length < 8) {
          markError(3, `member_${num}_phone`, `Team Member ${num} contact number is required.`);
        }
      });
    }

    // Step 4
    if (!upToStep || upToStep === 4) {
      if (hasNssMjcetMun === null) {
        markError(4, 'hasNssMjcetMun', 'Please select Yes or No regarding MUN experience.');
      }
      if (strongestAreas.length === 0) {
        markError(4, 'strongestAreas', "Please select at least one of your team's strongest areas.");
      }
      if (!politicalAgenda.trim()) {
        markError(4, 'politicalAgenda', "Please provide your team's political agenda.");
      } else {
        const words = politicalAgenda.trim().split(/\s+/).length;
        if (words < 30) {
          markError(
            4,
            'politicalAgenda',
            'Please provide a comprehensive response (at least 30 words, 200–300 recommended).',
          );
        }
      }
    }

    // Step 5
    if (!upToStep || upToStep === 5) {
      if (hasRecommendation === null) {
        markError(5, 'hasRecommendation', 'Please select Yes or No for the recommendation question.');
      }
      if (hasRecommendation === true && !recommenderName.trim()) {
        markError(5, 'recommenderName', 'Please provide the recommender’s name.');
      }
      if (!teamDeclaration) {
        markError(5, 'teamDeclaration', 'Please confirm the Team Declaration before submitting.');
      }
      if (!teamLeaderConfirmation) {
        markError(5, 'teamLeaderConfirmation', 'Please confirm Team Leader verification before submitting.');
      }
    }

    setErrors(err);
    return { valid: Object.keys(err).length === 0, firstFailedStep };
  };

  const handleNextStep = () => {
    const { valid } = validateFields(currentStep);
    if (!valid) return;
    setCurrentStep((prev) => Math.min(5, prev + 1));
  };

  const effectiveDeadline = registrationDeadlineOverride || YDS_CONFIG.registrationDeadlineDate;
  const isPastDeadline = new Date() > new Date(effectiveDeadline);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError('');

    if (submitting) return;

    if (previewMode) {
      setServerError('PREVIEW MODE — REGISTRATION SUBMISSIONS DISABLED');
      return;
    }

    if (isPastDeadline) {
      setServerError('Registration for YDS 2026 has officially closed. Applications are no longer accepted.');
      return;
    }

    const { valid, firstFailedStep } = validateFields();
    if (!valid) {
      if (firstFailedStep > 0) {
        setCurrentStep(firstFailedStep);
      }
      return;
    }

    setSubmitting(true);
    try {
      const cleanEmail = (applicantEmail || leader.email).trim().toLowerCase();

      const result = await submitTeamApplication({
        data: {
          temporaryTeamName: temporaryTeamName.trim(),
          applicationEmail: cleanEmail,
          teamLeader: {
            ...leader,
            email: cleanEmail,
            fullName: leader.fullName.trim(),
            contactNumber: leader.contactNumber.trim(),
            collegeName: leader.collegeName.trim(),
          },
          members: members.map((m) => ({
            ...m,
            fullName: m.fullName.trim(),
            contactNumber: m.contactNumber.trim(),
          })),
          experience: {
            hasNssMjcetMun: Boolean(hasNssMjcetMun),
            munEventDetails: munEventDetails.trim(),
            strongestAreas,
          },
          politicalAgenda: politicalAgenda.trim(),
          recommendation: {
            hasRecommendation: Boolean(hasRecommendation),
            recommenderName: hasRecommendation ? recommenderName.trim() : undefined,
          },
          declarations: {
            teamDeclaration,
            teamLeaderConfirmation,
          },
        },
      });

      setSubmittedAppId(result.applicationId);
      setSubmittedTeamName(temporaryTeamName.trim());
    } catch (err: unknown) {
      console.error(err);
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('DUPLICATE')) {
        setServerError(
          'An application has already been submitted with this email address. Each team can register only once.',
        );
      } else if (msg) {
        setServerError(msg);
      } else {
        setServerError(
          'Your application could not be submitted right now. Please check your details and try again.',
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedAppId) {
    return (
      <RegistrationSuccess
        applicationId={submittedAppId}
        teamName={submittedTeamName}
        onReset={() => {
          setSubmittedAppId(null);
          setTemporaryTeamName('');
          setApplicantEmail('');
          setPoliticalAgenda('');
          setTeamDeclaration(false);
          setTeamLeaderConfirmation(false);
          setCurrentStep(1);
        }}
      />
    );
  }

  const wordCount = politicalAgenda.trim() ? politicalAgenda.trim().split(/\s+/).length : 0;

  return (
    <form className="registration-form yds-team-form yds-dossier-form" onSubmit={handleSubmit} noValidate>
      {/* Form Top Title */}
      <div className="form-head">
        <span>
          {selectedTableId
            ? `TABLE ${selectedTableId} · PARLIAMENTARY DELEGATION DOSSIER (5 MEMBERS)`
            : 'PARLIAMENTARY DELEGATION DOSSIER · 5 MEMBERS'}
        </span>
        <span>{YDS_CONFIG.edition}</span>
      </div>

      {previewMode && (
        <div
          role="status"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 16px',
            marginBottom: '16px',
            borderRadius: '10px',
            background: '#0e1a2b',
            border: '1px solid #c69b4b',
            color: '#f3d796',
            fontSize: '12px',
            fontWeight: 700,
            letterSpacing: '0.08em',
          }}
        >
          <Info size={16} className="flex-none" aria-hidden="true" />
          <span>PREVIEW MODE — REGISTRATION SUBMISSIONS DISABLED</span>
        </div>
      )}

      {/* Stepper Progress Bar */}
      <nav className="yds-stepper" aria-label="Registration Steps">
        {FORM_STEPS.map((step) => {
          const isActive = currentStep === step.num;
          const isCompleted = currentStep > step.num;
          return (
            <button
              key={step.num}
              type="button"
              onClick={() => setCurrentStep(step.num)}
              className={`yds-step-pill ${isActive ? 'is-active' : ''} ${isCompleted ? 'is-done' : ''}`}
              aria-current={isActive ? 'step' : undefined}
            >
              <span className="yds-step-index">
                {isCompleted ? <Check size={12} aria-hidden="true" /> : `0${step.num}`}
              </span>
              <span className="yds-step-label">{step.short}</span>
            </button>
          );
        })}
      </nav>

      {isPastDeadline && (
        <div className="p-4 rounded border border-amber-500/40 bg-amber-500/10 text-amber-900 flex items-start gap-3">
          <AlertCircle size={20} className="text-amber-700 flex-shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-bold text-sm">Registration Has Closed</p>
            <p>
              The deadline for submitting team applications was <strong>{YDS_CONFIG.registrationDeadline}</strong>. New submissions are no longer being accepted.
            </p>
          </div>
        </div>
      )}

      <div className="yds-form-banner">
        <Users size={18} className="text-gold flex-none" />
        <div>
          <strong>Important Rule:</strong> Each application must consist of <strong>exactly 5 members</strong> (1 Team
          Leader + 4 Members — 3 Lok Sabha &amp; 2 Rajya Sabha). Only the Team Leader should submit on behalf of the team.
        </div>
      </div>

      {/* STEP 1: TEMPORARY TEAM IDENTIFIER */}
      {currentStep === 1 && (
        <div className="yds-form-section yds-step-panel">
          <div className="yds-section-title">
            <span className="step-num">01</span>
            <div>
              <h3>Temporary Team Name / Identifier</h3>
              <p>For application identification purposes only</p>
            </div>
          </div>

          <div className="yds-instruction-box row-layout">
            <Info size={16} className="text-gold flex-none mt-0.5" />
            <div className="text-xs leading-relaxed space-y-1">
              <p>• This is only a temporary team name/identifier for the registration process.</p>
              <p>
                • <strong>This will NOT be your final parliamentary party name.</strong>
              </p>
              <p>• Please do not use the name of any existing political party or organisation.</p>
              <p>
                • The final fictional parliamentary party will be allocated by the YDS Organising Committee after the selection process.
              </p>
            </div>
          </div>

          <div className="form-grid pt-4">
            <div className="form-field form-wide">
              <label htmlFor="field-temporaryTeamName">
                Temporary Team Name / Identifier <span>*</span>
              </label>
              <input
                id="field-temporaryTeamName"
                type="text"
                value={temporaryTeamName}
                onChange={(e) => setTemporaryTeamName(e.target.value)}
                placeholder="e.g. Alliance Phoenix, Deccan Scholars, The Centrists"
                maxLength={120}
                required
              />
              {errors['temporaryTeamName'] && <small role="alert">{errors['temporaryTeamName']}</small>}
            </div>

            <div className="form-field form-wide">
              <label htmlFor="field-applicantEmail">
                Application Email Address <span>*</span>
              </label>
              <input
                id="field-applicantEmail"
                type="email"
                value={applicantEmail}
                onChange={(e) => setApplicantEmail(e.target.value)}
                placeholder="teamlead@example.com (Official email for this team application)"
                maxLength={200}
                required
              />
              <span className="text-[11px] text-muted-foreground mt-1">
                Only one application per email address will be accepted. All official correspondence will be sent here.
              </span>
              {errors['applicantEmail'] && <small role="alert">{errors['applicantEmail']}</small>}
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: TEAM LEADER DETAILS */}
      {currentStep === 2 && (
        <div className="yds-form-section yds-step-panel">
          <div className="yds-section-title">
            <span className="step-num">02</span>
            <div>
              <h3>Member 1 — Team Leader Details (Lok Sabha)</h3>
              <p>Primary contact and representative for the delegation</p>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="field-leaderName">
                Full Name of Team Leader <span>*</span>
              </label>
              <input
                id="field-leaderName"
                type="text"
                value={leader.fullName}
                onChange={(e) => setLeader({ ...leader, fullName: e.target.value })}
                placeholder="Full name as per college ID"
                maxLength={100}
                required
              />
              {errors['leaderName'] && <small role="alert">{errors['leaderName']}</small>}
            </div>

            <div className="form-field">
              <label htmlFor="field-leaderEmail">
                Email Address of Team Leader <span>*</span>
              </label>
              <input
                id="field-leaderEmail"
                type="email"
                value={leader.email}
                onChange={(e) => setLeader({ ...leader, email: e.target.value })}
                placeholder="leader@gmail.com"
                maxLength={150}
                required
              />
              {errors['leaderEmail'] && <small role="alert">{errors['leaderEmail']}</small>}
            </div>

            <div className="form-field">
              <label htmlFor="field-leaderPhone">
                Contact Number (WhatsApp) <span>*</span>
              </label>
              <input
                id="field-leaderPhone"
                type="tel"
                value={leader.contactNumber}
                onChange={(e) => setLeader({ ...leader, contactNumber: e.target.value })}
                placeholder="10-digit mobile number"
                maxLength={15}
                required
              />
              {errors['leaderPhone'] && <small role="alert">{errors['leaderPhone']}</small>}
            </div>

            <div className="form-field">
              <label htmlFor="field-leaderCollege">
                College / Institution Name <span>*</span>
              </label>
              <input
                id="field-leaderCollege"
                type="text"
                value={leader.collegeName}
                onChange={(e) => setLeader({ ...leader, collegeName: e.target.value })}
                placeholder="e.g. MJCET, Osmania University, CBIT"
                maxLength={150}
                required
              />
              {errors['leaderCollege'] && <small role="alert">{errors['leaderCollege']}</small>}
            </div>

            <div className="form-field">
              <label htmlFor="field-leaderBranch">
                Branch / Course <span className="optional">(optional)</span>
              </label>
              <input
                id="field-leaderBranch"
                type="text"
                value={leader.courseBranch || ''}
                onChange={(e) => setLeader({ ...leader, courseBranch: e.target.value })}
                placeholder="e.g. B.E. Computer Science, BA Political Science"
                maxLength={100}
              />
            </div>

            <div className="form-field">
              <label htmlFor="field-leaderYear">
                Year of Study <span>*</span>
              </label>
              <select
                id="field-leaderYear"
                className="yds-select"
                value={leader.yearOfStudy}
                onChange={(e) => setLeader({ ...leader, yearOfStudy: e.target.value })}
              >
                {YEAR_OPTIONS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            {leader.yearOfStudy === 'Others' && (
              <div className="form-field form-wide">
                <label htmlFor="field-leaderYearOther">
                  Please specify your year / educational category <span>*</span>
                </label>
                <input
                  id="field-leaderYearOther"
                  type="text"
                  value={leader.yearOfStudyOther || ''}
                  onChange={(e) => setLeader({ ...leader, yearOfStudyOther: e.target.value })}
                  placeholder="e.g. Gap year, Recent Graduate, PhD scholar"
                  maxLength={100}
                  required
                />
                {errors['leaderYearOther'] && <small role="alert">{errors['leaderYearOther']}</small>}
              </div>
            )}
          </div>
        </div>
      )}

      {/* STEP 3: MEMBERS 2 TO 5 */}
      {currentStep === 3 && (
        <div className="yds-form-section yds-step-panel">
          <div className="yds-section-title">
            <span className="step-num">03</span>
            <div>
              <h3>Additional Team Members (Members 2 to 5)</h3>
              <p>Members 2–3 represent Lok Sabha · Members 4–5 represent Rajya Sabha</p>
            </div>
          </div>

          {([0, 1, 2, 3] as const).map((idx) => {
            const memberNum = idx + 2;
            const member = members[idx];
            const houseTag = memberNum <= 3 ? 'LOK SABHA SEAT' : 'RAJYA SABHA SEAT';
            return (
              <div className="yds-member-box" key={memberNum}>
                <div className="yds-member-header flex items-center justify-between gap-2">
                  <span className="yds-member-tag">TEAM MEMBER {memberNum}</span>
                  <span className="yds-mono-tag">{houseTag}</span>
                </div>
                <div className="form-grid pt-2">
                  <div className="form-field">
                    <label htmlFor={`field-member_${memberNum}_name`}>
                      Full Name <span>*</span>
                    </label>
                    <input
                      id={`field-member_${memberNum}_name`}
                      type="text"
                      value={member.fullName}
                      onChange={(e) => updateMember(idx, 'fullName', e.target.value)}
                      placeholder={`Full Name of Member ${memberNum}`}
                      maxLength={100}
                      required
                    />
                    {errors[`member_${memberNum}_name`] && (
                      <small role="alert">{errors[`member_${memberNum}_name`]}</small>
                    )}
                  </div>

                  <div className="form-field">
                    <label htmlFor={`field-member_${memberNum}_phone`}>
                      Contact Number <span>*</span>
                    </label>
                    <input
                      id={`field-member_${memberNum}_phone`}
                      type="tel"
                      value={member.contactNumber}
                      onChange={(e) => updateMember(idx, 'contactNumber', e.target.value)}
                      placeholder="Mobile / WhatsApp number"
                      maxLength={15}
                      required
                    />
                    {errors[`member_${memberNum}_phone`] && (
                      <small role="alert">{errors[`member_${memberNum}_phone`]}</small>
                    )}
                  </div>

                  <div className="form-field">
                    <label htmlFor={`field-member_${memberNum}_email`}>
                      Email Address <span className="optional">(optional)</span>
                    </label>
                    <input
                      id={`field-member_${memberNum}_email`}
                      type="email"
                      value={member.email || ''}
                      onChange={(e) => updateMember(idx, 'email', e.target.value)}
                      placeholder="member@example.com"
                      maxLength={150}
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor={`field-member_${memberNum}_college`}>
                      College / Course <span className="optional">(optional if same)</span>
                    </label>
                    <input
                      id={`field-member_${memberNum}_college`}
                      type="text"
                      value={member.college || ''}
                      onChange={(e) => updateMember(idx, 'college', e.target.value)}
                      placeholder={leader.collegeName || 'College name'}
                      maxLength={150}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* STEP 4: EXPERIENCE & POLITICAL AGENDA */}
      {currentStep === 4 && (
        <div className="yds-form-section yds-step-panel">
          <div className="yds-section-title">
            <span className="step-num">04</span>
            <div>
              <h3>Parliamentary Experience &amp; Political Agenda</h3>
              <p>Crucial selection criteria for YDS 2026 shortlisting</p>
            </div>
          </div>

          <div className="form-field form-wide mb-4">
            <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
              <legend className="form-label-text">
                Has anyone in your team previously participated in an MUN conducted by NSS MJCET? <span aria-hidden="true">*</span>
              </legend>
              <div className="yds-radio-group" role="radiogroup" aria-required="true">
                <label className="yds-radio-label">
                  <input
                    type="radio"
                    name="hasNssMjcetMun"
                    checked={hasNssMjcetMun === true}
                    onChange={() => setHasNssMjcetMun(true)}
                    aria-label="Yes, we have NSS MJCET MUN experience"
                  />
                  <span>Yes</span>
                </label>
                <label className="yds-radio-label">
                  <input
                    type="radio"
                    name="hasNssMjcetMun"
                    checked={hasNssMjcetMun === false}
                    onChange={() => setHasNssMjcetMun(false)}
                    aria-label="No, we do not have NSS MJCET MUN experience"
                  />
                  <span>No</span>
                </label>
              </div>
            </fieldset>
            {errors['hasNssMjcetMun'] && <small role="alert">{errors['hasNssMjcetMun']}</small>}
          </div>

          {hasNssMjcetMun === true && (
            <div className="form-field form-wide mb-4">
              <label htmlFor="field-munEventDetails">
                Mention the MUN/event name, committee and role, if applicable.
              </label>
              <span className="text-xs text-muted-foreground mb-1">
                Example: MJCET MUN — UNHRC — Delegate
              </span>
              <textarea
                id="field-munEventDetails"
                rows={2}
                value={munEventDetails}
                onChange={(e) => setMunEventDetails(e.target.value)}
                placeholder="List committee, year, role, or awards..."
                maxLength={500}
              />
            </div>
          )}

          <div className="form-field form-wide mb-5">
            <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
              <legend className="form-label-text">
                What are your team&apos;s strongest areas? <span aria-hidden="true">*</span>
              </legend>
              <div className="yds-checkbox-grid" role="group" aria-required="true">
                {STRONGEST_AREAS_OPTIONS.map((area) => (
                  <label key={area} className="yds-checkbox-card">
                    <input
                      type="checkbox"
                      checked={strongestAreas.includes(area)}
                      onChange={() => toggleStrongestArea(area)}
                      aria-label={area}
                    />
                    <span>{area}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            {errors['strongestAreas'] && <small role="alert">{errors['strongestAreas']}</small>}
          </div>

          <div className="yds-instruction-box">
            <p className="font-bold text-sm text-foreground">
              What would be your team&apos;s political agenda if you were representing a political party in Parliament? *
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Imagine that your five-member team has been elected to Parliament and is representing a political party.
              Describe the <strong className="text-foreground">core agenda, ideology and priorities</strong> that your team would represent in Parliament.
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-border/50">
              <span className="text-xs font-semibold text-gold">
                Recommended length: 200–300 words.
              </span>
              <span className="text-[11px] text-muted-foreground italic">
                We assess ideological clarity and parliamentary thinking.
              </span>
            </div>
          </div>

          <div className="form-field form-wide mt-3">
            <div className="flex justify-between items-center mb-1.5">
              <label htmlFor="field-politicalAgenda" className="m-0">
                Your Team&apos;s Political Agenda <span>*</span>
              </label>
              <span
                className={`text-xs ${
                  wordCount >= 200 && wordCount <= 350 ? 'text-green-700 font-semibold' : 'text-muted-foreground'
                }`}
              >
                Word count: {wordCount} words (Recommended: 200–300)
              </span>
            </div>
            <textarea
              id="field-politicalAgenda"
              value={politicalAgenda}
              onChange={(e) => setPoliticalAgenda(e.target.value)}
              placeholder="Present your team's political agenda, ideology, economic vision, key legislative bills you would introduce, and vision for India's governance..."
              rows={7}
              maxLength={4000}
              required
            />
            {errors['politicalAgenda'] && <small role="alert">{errors['politicalAgenda']}</small>}
          </div>
        </div>
      )}

      {/* STEP 5: RECOMMENDATION & DECLARATIONS */}
      {currentStep === 5 && (
        <div className="yds-form-section yds-step-panel">
          <div className="yds-section-title">
            <span className="step-num">05</span>
            <div>
              <h3>Recommendation &amp; Mandatory Declarations</h3>
              <p>Final verification before submitting to the YDS Organising Committee</p>
            </div>
          </div>

          <div className="form-field form-wide mb-4">
            <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
              <legend className="form-label-text">
                Has your team been recommended by a participant, Chairperson, Secretariat member or organiser from an NSS MJCET MUN? <span aria-hidden="true">*</span>
              </legend>
              <div className="yds-radio-group" role="radiogroup" aria-required="true">
                <label className="yds-radio-label">
                  <input
                    type="radio"
                    name="hasRecommendation"
                    checked={hasRecommendation === true}
                    onChange={() => setHasRecommendation(true)}
                    aria-label="Yes, we have a recommendation"
                  />
                  <span>Yes</span>
                </label>
                <label className="yds-radio-label">
                  <input
                    type="radio"
                    name="hasRecommendation"
                    checked={hasRecommendation === false}
                    onChange={() => setHasRecommendation(false)}
                    aria-label="No, we do not have a recommendation"
                  />
                  <span>No</span>
                </label>
              </div>
            </fieldset>
            {errors['hasRecommendation'] && <small role="alert">{errors['hasRecommendation']}</small>}
          </div>

          {hasRecommendation === true && (
            <div className="form-field form-wide mb-4">
              <label htmlFor="field-recommenderName">
                If yes, please provide their name. <span>*</span>
              </label>
              <input
                id="field-recommenderName"
                type="text"
                value={recommenderName}
                onChange={(e) => setRecommenderName(e.target.value)}
                placeholder="Name of participant, Chairperson, Secretariat member or organiser"
                maxLength={150}
                required
              />
              {errors['recommenderName'] && <small role="alert">{errors['recommenderName']}</small>}
            </div>
          )}

          <div className="space-y-3 pt-2">
            <label className="yds-checkbox-banner" htmlFor="field-teamDeclaration">
              <input
                id="field-teamDeclaration"
                type="checkbox"
                checked={teamDeclaration}
                onChange={(e) => setTeamDeclaration(e.target.checked)}
                required
              />
              <span className="text-xs leading-relaxed">
                <strong>Team Declaration: *</strong> We confirm that all information provided in this application is accurate and complete. We understand that submission of this application does not guarantee selection, and that final team selection and fictional party allocation rests entirely with the YDS Organising Committee.
              </span>
            </label>
            {errors['teamDeclaration'] && (
              <small role="alert" className="block text-destructive text-xs">
                {errors['teamDeclaration']}
              </small>
            )}

            <label className="yds-checkbox-banner" htmlFor="field-teamLeaderConfirmation">
              <input
                id="field-teamLeaderConfirmation"
                type="checkbox"
                checked={teamLeaderConfirmation}
                onChange={(e) => setTeamLeaderConfirmation(e.target.checked)}
                required
              />
              <span className="text-xs leading-relaxed">
                <strong>Team Leader Confirmation: *</strong> I confirm that I have obtained the consent of all five members before submitting this application on their behalf.
              </span>
            </label>
            {errors['teamLeaderConfirmation'] && (
              <small role="alert" className="block text-destructive text-xs">
                {errors['teamLeaderConfirmation']}
              </small>
            )}
          </div>
        </div>
      )}

      {/* Server Error Message */}
      {serverError && (
        <div className="yds-error-banner" role="alert">
          <AlertCircle size={18} className="flex-none" />
          <span>{serverError}</span>
        </div>
      )}

      {/* Step Navigation Footer */}
      <div className="form-footer mt-6">
        <div className="flex items-center gap-2">
          {currentStep > 1 && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
            >
              <ArrowLeft size={15} /> PREVIOUS
            </Button>
          )}
          <div className="text-xs text-muted-foreground hidden sm:block ml-2">
            <span className="font-semibold text-foreground">{YDS_CONFIG.dates}</span> · Fee: {YDS_CONFIG.registrationFee}
          </div>
        </div>

        {currentStep < 5 ? (
          <Button type="button" onClick={handleNextStep} className="min-w-[180px]">
            CONTINUE <ArrowRight size={16} />
          </Button>
        ) : (
          <Button
            type="submit"
            disabled={submitting || isPastDeadline || previewMode}
            className="min-w-[220px]"
          >
            {previewMode
              ? 'SUBMISSIONS DISABLED (PREVIEW)'
              : isPastDeadline
                ? 'REGISTRATION CLOSED'
                : submitting
                  ? 'VALIDATING & SUBMITTING…'
                  : 'SUBMIT TEAM APPLICATION'}{' '}
            <ArrowRight size={17} />
          </Button>
        )}
      </div>
    </form>
  );
}

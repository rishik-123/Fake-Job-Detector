import os
import joblib
import pandas as pd
from sklearn.model_selection import (
    train_test_split,
    StratifiedKFold,#every set contains proper number of fake and real sets
    cross_validate,
)
from sklearn.pipeline import Pipeline, FeatureUnion
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    balanced_accuracy_score,
    classification_report,
    confusion_matrix,
    average_precision_score,
    roc_auc_score,
)
from features import TextSignalExtractor

DATA_PATH = "dataset/fake_job_postings.csv"
MODEL_PATH = "model/job_scam_model.joblib"


def build_phishing_and_recruiter_samples() -> pd.DataFrame:
    """Balanced set of modern phishing/scam emails and legitimate recruiter DMs."""
    brands = [
        ("LinkedIn", "linkedin.com", "linkedin-hiring-verify.com"),
        ("Deloitte India", "deloitte.com", "deloitte-careers-portal.net"),
        ("Infosys", "infosys.com", "infosys-hr-onboarding.com"),
        ("TCS", "tcs.com", "tcs-recruitment-verify.org"),
        ("Wipro", "wipro.com", "wipro-talent-desk.com"),
        ("Accenture", "accenture.com", "accenture-offer-unlock.com"),
        ("Amazon", "amazon.com", "amazon-hiring-support.com"),
        ("Google", "google.com", "google-careers-auth.net"),
        ("Microsoft", "microsoft.com", "microsoft-talent-verify.com"),
        ("Capgemini", "capgemini.com", "capgemini-hr-portal.org"),
    ]

    scam_templates = [
        (
            "From: {brand} Talent Solutions <recruiter-alert@{spoof}>\n"
            "Subject: Action Required: Direct Interview Invite from {brand}\n"
            "Dear Member, your profile is set to limited visibility and your message is currently locked. "
            "Verify your LinkedIn login credentials within 6 hours to unlock your offer details: "
            "http://{spoof}/auth/login Failure to verify will automatically forfeit your candidacy."
        ),
        (
            "From: HR Desk <careers.{slug}.hiring@gmail.com>\n"
            "Subject: Direct Job Offer – Remote Operations Analyst\n"
            "Dear Candidate, no interview is required for this {brand} role. "
            "Confirm your seat within 4 hours on WhatsApp and pay a refundable security and document verification fee."
        ),
        (
            "From: Recruitment Operations <talent.{slug}@outlook.com>\n"
            "Subject: Next Steps: Remote Associate – {brand}\n"
            "Hello Candidate, our senior screening board approved your resume. "
            "Download Telegram for a 15-minute chat screening within 3 hours. "
            "An e-check will be issued immediately so you can order your MacBook and workstation kit from our certified vendor."
        ),
        (
            "URGENT: Your {brand} interview confirmation is pending! "
            "Verify your account and login credentials at http://{spoof}/verify?token=9182 "
            "within 2 hours or forfeit your candidacy immediately."
        ),
        (
            "Congratulations from {brand}! Confidential interview invitation for Remote Analyst. "
            "Click http://{spoof}/unlock-offer and share your OTP and bank details for payroll setup."
        ),
    ]

    legit_templates = [
        (
            "From: Talent Acquisition <careers@{official}>\n"
            "Subject: Interview Invitation – Software Engineer at {brand}\n"
            "Hi Jordan, thank you for applying through our official portal. "
            "Our engineering team would like to schedule a 45-minute technical interview via video call next Tuesday. "
            "You can review the role details at https://{official}/careers."
        ),
        (
            "Hello Priya, I am a Technical Recruiter at {brand}. I came across your profile and thought you might be "
            "a strong fit for our Cloud Engineer opening in Bengaluru. If interested, please apply directly on "
            "https://{official}/jobs and let me know your availability for a brief introductory call."
        ),
        (
            "Dear Alex, thank you for interviewing with {brand} last week. "
            "We are pleased to move forward to the final panel round with our hiring manager. "
            "Please reply to this @{official} email with two time slots that work for you."
        ),
        (
            "Hi Sam, following up on your application for Data Analyst at {brand}. "
            "No action is needed if you already submitted your resume on https://{official}. "
            "Our HR coordinator will send a calendar invite for the first-round interview."
        ),
        (
            "Good afternoon, this is an update regarding your Graduate Trainee application at {brand}. "
            "Our team is reviewing submissions this week and will contact shortlisted candidates via @{official}."
        ),
    ]

    rows = []
    for brand, official, spoof in brands:
        slug = brand.lower().split()[0]
        for tmpl in scam_templates:
            rows.append(
                {
                    "combined_text": tmpl.format(
                        brand=brand, official=official, spoof=spoof, slug=slug
                    ),
                    "fraudulent": 1,
                }
            )
        for tmpl in legit_templates:
            rows.append(
                {
                    "combined_text": tmpl.format(
                        brand=brand, official=official, spoof=spoof, slug=slug
                    ),
                    "fraudulent": 0,
                }
            )

    return pd.DataFrame(rows)


def load_dataset(path: str) -> pd.DataFrame:
    df = pd.read_csv(path)
    text_columns = [
        "title",
        "company_profile",
        "description",
        "requirements",
        "benefits",
    ]
    for col in text_columns:
        if col not in df.columns:
            df[col] = ""
    df[text_columns] = df[text_columns].fillna("")
    df["combined_text"] = df[text_columns].agg(" ".join, axis=1)
    df = df[df["combined_text"].str.strip() != ""][
        ["combined_text", "fraudulent"]
    ].copy()

    augmented = build_phishing_and_recruiter_samples()
    return pd.concat([df, augmented], ignore_index=True)


def build_pipeline() -> Pipeline:
    features = FeatureUnion([
        (
            "tfidf",
            TfidfVectorizer(
                lowercase=True,
                stop_words="english",
                ngram_range=(1, 2),
                max_features=100000,
                sublinear_tf=True,
            ),
        ),
        ("signals", TextSignalExtractor()),
    ])

    return Pipeline([
        ("features", features),
        (
            "classifier",
            LogisticRegression(
                penalty="l2",
                C=1.0,  #helps to keep small weights
                max_iter=2000,
                class_weight="balanced",
                random_state=42,
            ),
        ),
    ])


def main():
    df = load_dataset(DATA_PATH)
    X = df["combined_text"]
    y = df["fraudulent"].astype(int)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )

    # 5-fold stratified cross-validation on training split
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    cv_results = cross_validate(
        build_pipeline(),
        X_train,
        y_train,
        cv=cv,
        scoring=["f1", "roc_auc", "average_precision"],
        n_jobs=-1,
    )
    print("5-FOLD STRATIFIED CROSS-VALIDATION (Train Split)")
    print(
        f"  F1:     {cv_results['test_f1'].mean():.4f} +/- {cv_results['test_f1'].std():.4f}"
    )
    print(
        f"  ROC-AUC:{cv_results['test_roc_auc'].mean():.4f} +/- {cv_results['test_roc_auc'].std():.4f}"
    )
    print(
        f"  PR-AUC: {cv_results['test_average_precision'].mean():.4f} +/- {cv_results['test_average_precision'].std():.4f}\n"
    )

    model = build_pipeline()
    model.fit(X_train, y_train)

    preds = model.predict(X_test)
    probs = model.predict_proba(X_test)[:, 1]

    print(f"Dataset size: {len(df)} | Fraud rate: {y.mean() * 100:.2f}%")
    print(f"Accuracy: {accuracy_score(y_test, preds):.4f}")
    print(f"Balanced Accuracy: {balanced_accuracy_score(y_test, preds):.4f}")
    print(f"Fraud PR-AUC: {average_precision_score(y_test, probs):.4f}")
    print(f"ROC-AUC: {roc_auc_score(y_test, probs):.4f}")
    print("\nCLASSIFICATION REPORT")
    print(
        classification_report(
            y_test,
            preds,
            target_names=["Legitimate", "Fraudulent"],
            zero_division=0,
        )
    )
    print("CONFUSION MATRIX")
    print(confusion_matrix(y_test, preds))

    os.makedirs("model", exist_ok=True)
    joblib.dump(model, MODEL_PATH)
    print(f"\nModel saved at: {MODEL_PATH}")


if __name__ == "__main__":
    main()

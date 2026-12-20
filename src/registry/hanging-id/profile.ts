import logo from "./avefold-wordmark.png";

export const profile = {
  name: "Alex Morgan",
  role: "Software Engineer",
  location: "Mumbai, India",
  headline: "Building useful software.",
  bio: "I build practical web products, from clear interfaces to reliable backend systems.",
  email: "alex@example.com",
  skills: ["Go", "React", "PostgreSQL", "AWS"],
  portfolio: "https://example.com/",
  resume: "https://example.com/resume",
  logo,
  logoAlt: "Avefold",
  companyName: "Avefold",
  showCompanyNameOnCard: false,
};

export type Profile = typeof profile;

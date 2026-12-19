// ABO/Rh blood group union + clinical guide metadata shape.

export type BloodGroup =
  | "O+"
  | "O-"
  | "A+"
  | "A-"
  | "B+"
  | "B-"
  | "AB+"
  | "AB-";

export type BloodGroupGuide = {
  note: string;
  role: string;
  roleTone: "danger" | "success" | "muted";
};

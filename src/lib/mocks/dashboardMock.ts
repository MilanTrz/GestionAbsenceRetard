// types
export type Student = { id: number; name: string; };
export type AbsentStudent = { id: string; name: string; classe: string; cours: string; date: string; type: string; justification: string; };
export type StudentAbsence = { date: string; cours: string; type: string; statut: string; justification: string; action: string; };
export type IndividualStudent = { id: string; name: string; classe: string; email: string; stats: { totalAbsences: number; unjustifiedAbsences: number; dsToCatchUp: number; }; absences: StudentAbsence[]; };
export type RetakeDS = { studentId: string; studentName: string; classe: string; cours: string; date: string; motif: string; statut: string; };
export type Class = { id: string; label: string; };

export const dashboardMock = {
  students: [
    { id: 1, name: "Alice Dupont" },
    { id: 2, name: "Lucas Martin" },
    { id: 3, name: "Emma Bernard" },
    { id: 4, name: "Noah Petit" },
    { id: 5, name: "Chloe Robert" }
  ] as Student[],

  classes: [
    { id: "L1-MATH", label: "L1 Mathématiques" },
    { id: "L1-INFO", label: "L1 Informatique" }
  ] as Class[],

  absentsStudents: [
    {
      id: "P2301097",
      name: "Sophie Martin",
      classe: "L1 Mathématiques",
      cours: "Mathématiques L1",
      date: "15/01/2025",
      type: "Cours",
      justification: "Non justifiée"
    }
  ] as AbsentStudent[],

  individualStudent: {
    id: "P2301097",
    name: "Sophie Martin",
    classe: "L1 Mathématiques",
    email: "sophie.martin@univ-lyon1.fr",
    stats: {
      totalAbsences: 8,
      unjustifiedAbsences: 3,
      dsToCatchUp: 2
    },
    absences: [
      {
        date: "15/01/2025",
        cours: "Mathématiques L1",
        type: "Cours",
        statut: "Absent",
        justification: "Non justifiée",
        action: "Justifier"
      },
      {
        date: "10/01/2025",
        cours: "Mathématiques L1",
        type: "DS",
        statut: "Absent",
        justification: "Certificat médical",
        action: "Rattraper"
      }
    ]
  } as IndividualStudent,

  retakeDS: [
    {
      studentId: "P2301097",
      studentName: "Sophie Martin",
      classe: "L1 Mathématiques",
      cours: "Mathématiques L1",
      date: "10/01/2025",
      motif: "Certificat médical",
      statut: "À planifier"
    }
  ] as RetakeDS[]
};

export interface ExportData {
    id: number;
    nom: string;
    prenom: string;
    email: string;
    role: string;
    phone: string;
    groupe?: string;
    
}

export interface ExportParams {
    startDate: string;
    endDate: string;
    group: string;
    format: 'csv' | 'pdf';
}
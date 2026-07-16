import { supabase } from "./supabase";

export interface Consultant {
  id: string;
  name: string;
  phone: string;
  createdAt: Date;
  updatedAt: Date;
}

const toCamel = (row: Record<string, any>): Consultant => ({
  id: row.id,
  name: row.name,
  phone: row.phone,
  createdAt: new Date(row.created_at),
  updatedAt: new Date(row.updated_at),
});

export const getConsultants = async (): Promise<Consultant[]> => {
  const { data, error } = await supabase
    .from("consultants")
    .select("*")
    .order("name", { ascending: true });

  if (error) throw error;
  return (data ?? []).map(toCamel);
};

export const createConsultant = async (
  data: Omit<Consultant, "id" | "createdAt" | "updatedAt">
): Promise<Consultant> => {
  const now = new Date().toISOString();

  const { data: inserted, error } = await supabase
    .from("consultants")
    .insert({ name: data.name, phone: data.phone, created_at: now, updated_at: now })
    .select("*")
    .single();

  if (error) throw error;
  return toCamel(inserted!);
};

export const updateConsultant = async (
  id: string,
  data: Partial<Pick<Consultant, "name" | "phone">>
): Promise<void> => {
  const { error } = await supabase
    .from("consultants")
    .update({ ...data, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) throw error;
};

export const deleteConsultant = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from("consultants")
    .delete()
    .eq("id", id);

  if (error) throw error;
};

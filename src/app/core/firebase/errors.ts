// Erro que o Firestore devolve quando as Security Rules recusam a operação
export function isPermissionDenied(error: unknown): boolean {
  return (error as { code?: string } | null)?.code === 'permission-denied';
}

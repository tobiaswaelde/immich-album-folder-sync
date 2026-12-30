export type AddAssetResult = {
  id: string;
  success: boolean;
  error?: 'duplicate' | 'no_permission' | 'not_found' | 'unknown' | (string & {});
};

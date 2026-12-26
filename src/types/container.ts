export type ContainerSizeId = '20ft' | '40ft' | '40hc' | '45ft'

export interface ContainerOption {
  id: ContainerSizeId
  /** Short label for selector pills */
  label: string
  description: string
  /** Value sent to the CRM. Align with CRM container-type master data. */
  crmValue: string
  /** Model proportions for the 3D viewer only – never displayed. */
  model: { length: number; height: number; highCube: boolean }
}

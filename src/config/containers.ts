import type { ContainerOption, ContainerSizeId } from '@/types/container'

/**
 * Design-reference list. `GET /api/container-types` filters it against the CRM
 * container master when the CRM is configured, so only approved sizes are offered.
 */
export const containerOptions: ContainerOption[] = [
  {
    id: '20ft',
    label: '20 FT',
    description: 'A compact choice for dense or smaller shipments.',
    crmValue: '20ft',
    model: { length: 6.06, height: 2.59, highCube: false },
  },
  {
    id: '40ft',
    label: '40 FT',
    description: 'More floor length for larger consignments.',
    crmValue: '40ft',
    model: { length: 12.19, height: 2.59, highCube: false },
  },
  {
    id: '40hc',
    label: '40 FT High Cube',
    description: 'Extra height for bulky, lightweight cargo.',
    crmValue: '40ft HC',
    model: { length: 12.19, height: 2.9, highCube: true },
  },
  {
    id: '45ft',
    label: '45 FT',
    description: 'Added length for high-volume cargo.',
    crmValue: '45ft',
    model: { length: 13.72, height: 2.9, highCube: true },
  },
]

export const defaultContainer: ContainerSizeId = '40hc'

export const isContainerSize = (v: unknown): v is ContainerSizeId => containerOptions.some((c) => c.id === v)
export const containerById = (id: ContainerSizeId) => containerOptions.find((c) => c.id === id)!

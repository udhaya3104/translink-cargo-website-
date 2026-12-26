export const serviceDetails = {
  import: {
    name: 'Import',
    eyebrow: 'Import container',
    title: 'From the port to your warehouse',
    text: 'Request road transport for a loaded import container, from the port or terminal to your delivery location.',
    accent: '#19e5c4',
    have: ['Pickup port or terminal', 'Delivery location and full address', 'Container size and quantity', 'Cargo description and approximate weight', 'Preferred delivery date', 'Shipment reference or container number, if you have one'],
    flow: [
      { title: 'Send your request', text: 'Fill in shipment, route and schedule details online.' },
      { title: 'Get a reference', text: 'You see it as soon as the booking system accepts the request.' },
      { title: 'We review', text: 'Our operations team checks the route, dates and container size.' },
      { title: 'Port to door', text: 'Once a transporter is assigned, the container is collected and delivered.' },
    ],
    faq: [
      { q: 'Does a reference mean my truck is confirmed?', a: 'No. A reference means we received your request. Vehicle assignment is confirmed separately.' },
      { q: 'Can I request more than one container?', a: 'Yes. Set the quantity in the first step. All containers in one request share the same size and route.' },
      { q: 'What if I do not have the container number yet?', a: 'Leave it blank. It is optional and can be shared with our team later.' },
    ],
  },
  export: {
    name: 'Export',
    eyebrow: 'Export container',
    title: 'From your warehouse to the port',
    text: 'Request road transport for a loaded export container, from the loading or stuffing point to the port or terminal.',
    accent: '#ff7a24',
    have: ['Loading or stuffing location and address', 'Destination port or terminal', 'Container size and quantity', 'Cargo description and approximate weight', 'Preferred pickup date and time', 'Booking or shipment reference, if you have one'],
    flow: [
      { title: 'Send your request', text: 'Fill in shipment, loading point and schedule details online.' },
      { title: 'Get a reference', text: 'You see it as soon as the booking system accepts the request.' },
      { title: 'We review', text: 'Our operations team checks the route, dates and container size.' },
      { title: 'Door to port', text: 'Once a transporter is assigned, the container is loaded and moved to the terminal.' },
    ],
    faq: [
      { q: 'Does a reference mean my truck is confirmed?', a: 'No. A reference means we received your request. Vehicle assignment is confirmed separately.' },
      { q: 'Should I mention my gate-in cut-off?', a: 'Yes. Add it under special instructions so the team can take it into account during review.' },
      { q: 'Can I ask for a loading time?', a: 'You can choose a preferred time window. The final time is agreed after review.' },
    ],
  },
} as const

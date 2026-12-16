// src/lib/gaProperties.js

export function getAvailableProperties() {
  const properties = [];

  // Dynamically load all properties from environment variables
  let index = 1;
  while (process.env[`GA_PROPERTY_${index}_ID`]) {
    const property = {
      id: index,
      propertyId: process.env[`GA_PROPERTY_${index}_ID`],
      name: process.env[`GA_PROPERTY_${index}_NAME`] || `Website ${index}`,
      link: process.env[`GA_PROPERTY_${index}_link`],
      clientEmail: process.env[`GA_PROPERTY_${index}_CLIENT_EMAIL`],
      privateKey: process.env[`GA_PROPERTY_${index}_PRIVATE_KEY`],
    };

    if (property.propertyId && property.clientEmail && property.privateKey) {
      properties.push(property);
    }

    index++;
  }

  return properties;
}

export function getPropertyById(id) {
  const properties = getAvailableProperties();
  return properties.find((p) => p.id === parseInt(id));
}

export function getPropertyList() {
  const properties = getAvailableProperties();
  return properties.map((p) => ({
    id: p.id,
    name: p.name,
    propertyId: p.propertyId,
    link: p.link,
  }));
}

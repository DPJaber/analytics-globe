// src/lib/gaProperties.js

export function getAvailableProperties() {
  const properties = [];

  // Dynamically load all properties from environment variables
  const indices = Object.keys(process.env)
    .map((key) => /^GA_PROPERTY_([1-9]\d*)_ID$/.exec(key)?.[1])
    .filter(Boolean).map(Number).sort((a, b) => a - b);
  for (const index of indices) {
    const property = {
      id: index,
      propertyId: process.env[`GA_PROPERTY_${index}_ID`],
      name: process.env[`GA_PROPERTY_${index}_NAME`] || `Website ${index}`,
      link: process.env[`GA_PROPERTY_${index}_LINK`] || process.env[`GA_PROPERTY_${index}_link`],
      clientEmail: process.env[`GA_PROPERTY_${index}_CLIENT_EMAIL`],
      privateKey: process.env[`GA_PROPERTY_${index}_PRIVATE_KEY`],
    };

    if (property.propertyId && property.clientEmail && property.privateKey) {
      properties.push(property);
    }

  }

  return properties;
}

export function getPropertyById(id) {
  const properties = getAvailableProperties();
  return properties.find((p) => p.id === Number(id));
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

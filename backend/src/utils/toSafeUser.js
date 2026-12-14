/** Returns a client-safe representation of a user document. */
function toSafeUser(user) {
  if (!user) return null;
  const obj = user.toObject ? user.toObject() : user;
  return {
    id: String(obj._id || obj.id),
    name: obj.name,
    email: obj.email,
    phone: obj.phone || '',
    role: obj.role,
    addresses: (obj.addresses || []).map((a) => ({
      id: String(a._id || a.id),
      label: a.label || 'Home',
      fullName: a.fullName,
      phone: a.phone,
      line1: a.line1,
      line2: a.line2 || '',
      city: a.city,
      state: a.state,
      pincode: a.pincode,
      isDefault: Boolean(a.isDefault),
    })),
    createdAt: obj.createdAt,
  };
}

module.exports = toSafeUser;

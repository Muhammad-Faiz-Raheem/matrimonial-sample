export const defaults = {
  name: "Mehr Matrimonial",
  phone: "",
  email: "",
  whatsapp: "",
  address: "",
  hours: "",
  theme: "plum",
  fill: "#176448",
  textColor: "",
  border: "#fff8ee",
  width: 2,
  logo: "",
};
export function validate(s) {
  if (
    !s ||
    Object.keys(s).length !== Object.keys(defaults).length ||
    Object.entries(defaults).some(([k, v]) => typeof s[k] !== typeof v)
  )
    return false;
  const phone = (v) =>
    !v ||
    (/^\+[1-9][0-9 ()-]*$/.test(v) &&
      /^\d{7,15}$/.test(v.replace(/\D/g, "")) &&
      v.length <= 28);
  return (
    !!s.name.trim() &&
    s.name.length <= 60 &&
    phone(s.phone) &&
    phone(s.whatsapp) &&
    s.email.length <= 160 &&
    (!s.email || /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(s.email)) &&
    s.address.length <= 180 &&
    s.hours.length <= 120 &&
    ["plum", "sage", "indigo"].includes(s.theme) &&
    [s.fill, s.border].every((c) => /^#[\da-f]{6}$/i.test(c)) &&
    (s.textColor === "" || /^#[\da-f]{6}$/i.test(s.textColor)) &&
    Number.isInteger(s.width) &&
    s.width >= 0 &&
    s.width <= 6 &&
    (!s.logo ||
      (s.logo.length < 200000 &&
        /^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/=]+$/.test(s.logo)))
  );
}

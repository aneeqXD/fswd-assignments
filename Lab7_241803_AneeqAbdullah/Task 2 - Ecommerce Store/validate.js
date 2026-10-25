class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function fields(body, allowed, required = allowed) {
  if (Object.keys(body).some((key) => !allowed.includes(key))) {
    throw new HttpError(400, `Allowed fields: ${allowed.join(', ')}`);
  }
  for (const key of required) {
    if (!Object.hasOwn(body, key)) throw new HttpError(400, `${key} is required`);
  }
}

function text(value, name, min = 1, max = 200) {
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max) {
    throw new HttpError(400, `${name} must contain ${min}-${max} characters`);
  }
  return value.trim();
}

function integer(value, name, min = 1, max = Number.MAX_SAFE_INTEGER) {
  if (!Number.isSafeInteger(value) || value < min || value > max) {
    throw new HttpError(400, `${name} must be an integer from ${min} to ${max}`);
  }
  return value;
}

function id(value) {
  if (!/^[1-9]\d*$/.test(value)) throw new HttpError(400, 'ID must be a positive integer');
  return integer(Number(value), 'ID');
}

function email(value) {
  const result = text(value, 'email', 3, 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result)) throw new HttpError(400, 'Invalid email');
  return result;
}

function password(value) {
  if (typeof value !== 'string' || value.length < 6 || value.length > 128) {
    throw new HttpError(400, 'password must contain 6-128 characters');
  }
  return value;
}

function product(body) {
  const name = text(body.name, 'name');
  const category = text(body.category, 'category', 1, 80);
  const { price } = body;
  if (!Number.isFinite(price) || price < 0 || price > 10000000
      || Math.abs(price * 100 - Math.round(price * 100)) > 0.000001) {
    throw new HttpError(400, 'price must be from 0 to 10000000 with at most two decimal places');
  }
  const icon = body.icon ?? 'bi-box-seam';
  const color = body.color ?? '#eef0f3';
  const rating = body.rating ?? 0;
  if (typeof icon !== 'string' || !/^bi-[a-z0-9-]{1,60}$/.test(icon)) {
    throw new HttpError(400, 'icon must be a Bootstrap icon class, for example bi-headphones');
  }
  if (typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color)) {
    throw new HttpError(400, 'color must be a six-digit hex color');
  }
  if (!Number.isFinite(rating) || rating < 0 || rating > 5) {
    throw new HttpError(400, 'rating must be a number from 0 to 5');
  }
  return { name, category, price, icon, color, rating };
}

function shipping(body) {
  fields(body, ['fullName', 'phone', 'address', 'city', 'postal', 'payment']);
  const result = {
    fullName: text(body.fullName, 'fullName', 3),
    phone: text(body.phone, 'phone'),
    address: text(body.address, 'address', 5, 500),
    city: text(body.city, 'city'),
    postal: text(body.postal, 'postal'),
    payment: text(body.payment, 'payment'),
  };
  if (!/^03[0-9]{9}$/.test(result.phone)) throw new HttpError(400, 'phone must look like 03001234567');
  if (!/^[0-9]{5}$/.test(result.postal)) throw new HttpError(400, 'postal must contain five digits');
  if (!['Islamabad', 'Rawalpindi', 'Lahore', 'Karachi', 'Multan', 'Peshawar', 'Faisalabad'].includes(result.city)) {
    throw new HttpError(400, 'Choose one of the supported delivery cities');
  }
  if (!['Cash on Delivery', 'JazzCash / Easypaisa', 'Card'].includes(result.payment)) {
    throw new HttpError(400, 'Invalid payment method');
  }
  return result;
}

module.exports = { HttpError, fields, text, integer, id, email, password, product, shipping };

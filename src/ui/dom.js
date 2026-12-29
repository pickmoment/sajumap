const $ = (id) => document.getElementById(id),
  set = (id, str) => ($(id).textContent = str);
const deg = (obj) => obj.longitude.toFixed(2) + '°';
const heads = ['연주', '월주', '일주', '시주'];

export { $, set, deg, heads };

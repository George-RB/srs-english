
export function currentUser(req, _res, next) {
  req.user = { id: 1 };
  next();
}
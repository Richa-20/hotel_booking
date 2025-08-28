// middlewares/flashMessage.middleware.js
 const flashMessage = (req, res, next) => {
  res.locals.success = req.session.success || null;
  res.locals.error = req.session.error || null;

  // Clear session after assigning to res.locals
 delete req.session.success ;
 delete req.session.error ;

  next();
};



export default flashMessage
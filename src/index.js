// www -> dominio principal: Paddle solo tiene aprobado trazoencorto.com
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.hostname === 'www.trazoencorto.com') {
      u.hostname = 'trazoencorto.com';
      return Response.redirect(u.toString(), 301);
    }
    return env.ASSETS.fetch(req);
  }
};

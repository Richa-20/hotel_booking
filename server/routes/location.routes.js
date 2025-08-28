import express  from 'express';
const router = express.Router();
import { Country, State, City } from 'country-state-city';

router.get('/countries', (req, res) => {
  res.json(Country.getAllCountries());
});

router.get('/states/:countryCode', (req, res) => {
  res.json(State.getStatesOfCountry(req.params.countryCode));
});

router.get('/cities/:countryCode/:stateCode', (req, res) => {
  res.json(City.getCitiesOfState(req.params.countryCode, req.params.stateCode));
});

export default router;

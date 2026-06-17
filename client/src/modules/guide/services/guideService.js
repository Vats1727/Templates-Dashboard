import { apiService } from '../../../shared/services/api';

export const guideService = {
  getGuide: () => apiService.getGuide(),
  saveGuide: (guideData) => apiService.saveGuide(guideData)
};

import { Request, Response } from 'express';
import { phoneLoginSchema, validationErrorResponse } from '../validation';

/**
 * Phone login is deliberately unavailable until a real OTP provider is
 * integrated. A phone number alone never creates a user or issues a token.
 */
export const loginOrRegister = (req: Request, res: Response) => {
  const validation = phoneLoginSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json(validationErrorResponse(validation.error));
  }

  return res.status(501).json({
    success: false,
    code: 'OTP_NOT_CONFIGURED',
    message: 'Phone login is unavailable until a verification-code provider is configured'
  });
};

const loggedInNewsletterService = require(
  '../../services/logged-in-newsletter.service'
);

const getLoggedInUsers = async (req, res, next) => {
  try {
    const result = await loggedInNewsletterService.getLoggedInUsers(req.query);
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 20);

    return res.status(200).json({
      success: true,
      message: 'Logged-in newsletter recipients retrieved successfully.',
      data: result.rows,
      pagination: {
        total: result.count,
        page,
        limit,
        totalPages: Math.ceil(result.count / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

const sendNewsletterToLoggedInUsers = async (req, res, next) => {
  try {
    const result =
      await loggedInNewsletterService.sendNewsletterToLoggedInUsers(req.body);

    return res.status(200).json({
      success: true,
      message: result.is_test
        ? 'Test newsletter email sent successfully.'
        : 'Newsletter emails sent to logged-in users successfully.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const sendTemplateByIdToLoggedInUsers = async (req, res, next) => {
  try {
    const result =
      await loggedInNewsletterService.sendNewsletterToLoggedInUsers({
        ...(req.body || {}),
        template_id: req.params.id,
      });

    return res.status(200).json({
      success: true,
      message: result.is_test
        ? 'Test newsletter email sent successfully.'
        : 'Newsletter template sent to logged-in users successfully.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getLoggedInUsers,
  sendNewsletterToLoggedInUsers,
  sendTemplateByIdToLoggedInUsers,
};

export const SITE_NAME = 'CSE 340 Service Network';
export const SITE_DESCRIPTION =
    'Connect with local organizations and discover volunteer service opportunities in your community.';
export const SITE_URL = new URL(
    process.env.PUBLIC_SITE_URL || 'https://cse340-2dmp.onrender.com'
).origin;

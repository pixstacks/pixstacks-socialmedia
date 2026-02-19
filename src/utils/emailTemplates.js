const emailTemplates = {
    planPurchaseMail: async (data) => {
        let html = `<html>
<head>
    <title></title>
    <link rel="preconnect" href="https://fonts.gstatic.com">
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap" rel="stylesheet">
</head>
<body style="box-sizing: border-box;">
    <table width="700" align="center" bgcolor="#f9f9f9" cellpadding="0" cellspacing="0"
        style="font-family: 'Poppins', sans-serif!important;text-align:center;margin:auto!important;">
        <tbody>
            <tr>
                <td align="center" valign="top">
                    <table width="700" cellpadding="0" cellspacing="0" style="margin:auto!important;">
                        <tbody>
                            <tr>
                                <td align="center">
                                    <table border="0" cellpadding="0" cellspacing="0" width="100%">
                                        <tbody>
                                            <tr>
                                                <td style="background-color:#f9f9f9;">
                                                    <table border="0" cellpadding="0" cellspacing="0" width="100%"
                                                        style="background-color:#f9f9f9;">
                                                        <tbody>
                                                            <tr>
                                                                <td style="padding: 40px 30px 0;">
                                                                    <table border="0" cellpadding="0" cellspacing="0"
                                                                        width="100%" style="margin: auto;">
                                                                        <tbody>
                                                                            <tr>
                                                                                <td align="center" width="100%"
                                                                                    style="background-color:#ffffff;border: 1px solid #fef1e6;box-shadow: 0px 0px 29px 0px #eaeaea;">
                                                                                    <table border="0" cellpadding="0"
                                                                                        cellspacing="0" width="100%"
                                                                                        bgcolor="#ffffff">
                                                                                        <tbody>
                                                                                            <tr>
                                                                                                <td
                                                                                                    style="padding: 30px 30px 0px;">
                                                                                                    <img alt="images"
                                                                                                        src='${data.logo}'
                                                                                                        style="border:0;">
                                                                                                </td>
                                                                                            </tr>
                                                                                        </tbody>
                                                                                    </table>
                                                                                    <table border="0" cellpadding="0"
                                                                                        cellspacing="0" width="100%"
                                                                                        bgcolor="#ffffff">
                                                                                        <tbody>
                                                                                            <tr>
                                                                                                <td
                                                                                                    style="font-size:24px!important;line-height:26px!important;color: #40404c!important;padding:30px 30px 0;font-weight: 700;">
                                                                                                    Hey ${data.name},
                                                                                                </td>
                                                                                            </tr>
                                                                                            <tr>
                                                                                                <td
                                                                                                    style="font-size:15px!important;line-height:26px!important;color: #898c9b!important;padding:20px 30px 0;font-weight: 400;">
                                                                                                    Thank you for
                                                                                                    purchasing the
                                                                                                    Plan:
                                                                                                    ${data.planName}
                                                                                                    with ${data.appName}
                                                                                                    We’re excited to
                                                                                                    have you on board
                                                                                                    and are committed to
                                                                                                    providing you with a
                                                                                                    seamless and
                                                                                                    enhanced experience.
                                                                                                </td>
                                                                                            </tr>
                                                                                            <tr>
                                                                                                <td
                                                                                                    style="font-size:14px!important;line-height:26px!important;color: #898c9b!important;padding:20px 30px 0;font-weight: 400;">
                                                                                                    Your plan is now
                                                                                                    activated, and you
                                                                                                    can begin enjoying
                                                                                                    all the premium
                                                                                                    features right away.
                                                                                                </td>
                                                                                            </tr>
                                                                                            <tr>
                                                                                                <td
                                                                                                    style="font-size:14px!important;line-height:26px!important;color: #898c9b!important;padding:5px 30px 0;font-weight: 400;">
                                                                                                    If you have any
                                                                                                    questions or need
                                                                                                    assistance, feel
                                                                                                    free to reach out to
                                                                                                    our support team at
                                                                                                    ${data.supportMail}.
                                                                                                    We’re here to help!
                                                                                                </td>
                                                                                            </tr>
                                                                                            <tr>
                                                                                                <td
                                                                                                    style="font-size:14px!important;line-height:26px!important;color: #898c9b!important;padding:5px 30px 0;font-weight: 400;">
                                                                                                    Thank you for being
                                                                                                    a valued customer!
                                                                                                </td>
                                                                                            </tr>
                                                                                            <tr>
                                                                                                <td
                                                                                                    style="font-size:16px!important;line-height:26px!important;color: #40404c!important;padding:10px 30px 0;font-weight: 600;">
                                                                                                    Cheers,
                                                                                                </td>
                                                                                            </tr>
                                                                                            <tr>
                                                                                                <td
                                                                                                    style="font-size:16px!important;line-height:26px!important;color: #40404c!important;padding:0px 30px 30px;font-weight: 600;">
                                                                                                    ${data.appName} Team
                                                                                                </td>
                                                                                            </tr>
                                                                                        </tbody>
                                                                                    </table>
                                                                                </td>
                                                                            </tr>
                                                                            <tr>
                                                                                <td align="center"
                                                                                    style="font-size:15px!important;line-height:26px!important;color: #898c9b!important;padding:30px 5px 40px;font-weight: 400;">
                                                                                    Questions? Email us at <a
                                                                                        href="mailto:${data.supportMail}"
                                                                                        style="color: #21cc99!important;font-weight: 500;text-decoration: none!important;">${data.supportMail}</a>
                                                                                </td>
                                                                            </tr>
                                                                        </tbody>
                                                                    </table>
                                                                </td>
                                                            </tr>
                                                        </tbody>
                                                    </table>
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </td>
            </tr>
        </tbody>
    </table>
</body>
</html>  `
        return html
    },
    newUserMail: async (data) => {
        let html = `<html>
                    <head>
                        <title></title>
                        <link rel="preconnect" href="https://fonts.gstatic.com">
                            <link
                                href="https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,300;1,400;1,500;1,600;1,700;1,800&display=swap"
                                rel="stylesheet">
                            </head>
                            <body style="box-sizing: border-box;">
                                <table width="700" align="center" bgcolor="#f9f9f9" cellpadding="0" cellspacing="0"
                                    style="font-family: 'Poppins', sans-serif!important;text-align:center;margin:auto!important;">
                                    <tbody>
                                        <tr>
                                            <td align="center" valign="top">
                                                <table width="700" cellpadding="0" cellspacing="0" style="margin:auto!important;">
                                                    <tbody>
                                                        <tr>
                                                            <td align="center">
                                                                <table border="0" cellpadding="0" cellspacing="0" width="100%">
                                                                    <tbody>
                                                                        <tr>
                                                                            <td style="background-color:#f9f9f9;">
                                                                                <table border="0" cellpadding="0" cellspacing="0" width="100%"
                                                                                    style="background-color:#f9f9f9;">
                                                                                    <tbody>
                                                                                        <tr>
                                                                                            <td style="padding: 40px 30px 0;">
                                                                                                <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: auto;">
                                                                                                    <tbody>
                                                                                                        <tr>
                                                                                                            <td align="center" width="100%"
                                                                                                                style="background-color:#ffffff;border: 1px solid #fef1e6;box-shadow: 0px 0px 29px 0px #eaeaea;">
                                                                                                                <table border="0" cellpadding="0" cellspacing="0" width="100%"
                                                                                                                    bgcolor="#ffffff">
                                                                                                                    <tbody>
                                                                                                                        <tr>
                                                                                                                            <td style="padding: 30px 30px 0px;">
                                                                                                                                <img alt="images"
                                                                                                                                    src='${data.logo}'
                                                                                                                                    style="border:0;">
                                                                                                                            </td>
                                                                                                                        </tr>
                                                                                                                    </tbody>
                                                                                                                </table>
                                                                                                                <table border="0" cellpadding="0" cellspacing="0" width="100%"
                                                                                                                    style="background: #ffffff!important;" bgcolor="#ffffff">
                                                                                                                    <tbody>
                                                                                                                        <tr>
                                                                                                                            <td
                                                                                                                                style="font-size:24px!important;line-height:26px!important;color: #40404c!important;padding:30px 30px 0;font-weight: 700;">
                                                                                                                                Hey ${data.name},</td>
                                                                                                                        </tr>
                                                                                                                        <tr>
                                                                                                                            <td
                                                                                                                                style="font-size:18px!important;line-height:26px!important;color: #898c9b!important;padding:20px 30px 0;font-weight: 400;">
                                                                                                                                Welcome to ${data.appName}! We’re excited to have you on board and can’t wait for you to explore
                                                                                                                                everything we offer.
                                                                                                                            </td>
                                                                                                                        </tr>
                                                                                                                        <tr>
                                                                                                                            <td
                                                                                                                                style="font-size:16px!important;line-height:26px!important;color: #40404c!important;padding:30px 30px 0;font-weight: 700;">
                                                                                                                                <span style="color: #40404c;">Your
                                                                                                                                    Login
                                                                                                                                    Details:</span>
                                                                                                                            </td>
                                                                                                                        </tr>
                                                                                                                        <tr>
                                                                                                                            <td style="font-size:16px;font-weight: 400; padding:5px 30px 0;">
                                                                                                                                <span style="color: #21cc99;">Email</span>
                                                                                                                                : <a href="mailto:${data.email}"
                                                                                                                                    style="color:#898c9b!important;font-weight: 500;text-decoration: none!important;">${data.email}</span>
                                                                                                                            </td>
                                                                                                                        </tr>
                                                                                                                        <tr>
                                                                                                                            <td style="font-size:16px;font-weight: 400; padding:5px 30px 0;">
                                                                                                                                <span style="color: #21cc99;">Password</span>
                                                                                                                                : <span
                                                                                                                                    style="color:#898c9b!important;font-weight: 500;text-decoration: none!important;">${data.password}</span>
                                                                                                                            </td>
                                                                                                                        </tr>
                                                                                                                        <tr>
                                                                                                                            <td style="font-size:16px;font-weight: 400; padding:5px 30px 0;">
                                                                                                                                <span style="color: #21cc99;">Your current plan is:</span>
                                                                                                                                :<span
                                                                                                                                    style="color:#898c9b!important;font-weight: 500;text-decoration: none!important;"> ${data.planName}</span>
                                                                                                                            </td>
                                                                                                                        </tr>
                                                                                                                        <tr>
                                                                                                                            <td
                                                                                                                                style="font-size:16px!important;line-height:26px!important;color: #40404c!important;padding:30px 30px 0;font-weight: 700;">
                                                                                                                                Get Started in 3 Simple Steps:</td>
                                                                                                                        </tr>
                                                                                                                        <tr>
                                                                                                                            <td
                                                                                                                                style="font-size:16px!important;line-height:26px!important;color: #898c9b!important;padding:5px 30px 0;font-weight: 400;">
                                                                                                                                1. Log in to your
                                                                                                                                account: <a href="${process.env.APP_URL + 'signin'}"
                                                                                                                                    style="font-size:16px!important;line-height:26px!important;color: #0000EE!important;font-weight: 400;">${process.env.APP_URL + 'login'}</a>
                                                                                                                            </td>
                                                                                                                        </tr>
                                                                                                                        <tr>
                                                                                                                            <td
                                                                                                                                style="font-size:16px!important;line-height:26px!important;color: #898c9b!important;padding:5px 30px 0;font-weight: 400;">
                                                                                                                                2. Complete onboarding and explore your ${data.appName} to discover and manage your contents.
                                                                                                                            </td>
                                                                                                                        </tr>
                                                                                                                        <tr>
                                                                                                                            <td
                                                                                                                                style="font-size:16px!important;line-height:26px!important;color: #898c9b!important;padding:5px 30px 0;font-weight: 400;">
                                                                                                                                3.Connect your social account to start your journey.
                                                                                                                            </td>
                                                                                                                        </tr>
                                                                                                                        <tr>
                                                                                                                            <td
                                                                                                                                style="font-size:16px!important;line-height:26px!important;color: #898c9b!important;padding:5px 30px 0;font-weight: 400;">
                                                                                                                                We’re excited to see you thrive with
                                                                                                                                ${data.appName}.
                                                                                                                            </td>
                                                                                                                        </tr>
                                                                                                                        <tr>
                                                                                                                            <td
                                                                                                                                style="font-size:16px!important;line-height:26px!important;color: #40404c!important;padding:30px 30px 0;font-weight: 600;">
                                                                                                                                Cheers,</td>
                                                                                                                        </tr>
                                                                                                                        <tr>
                                                                                                                            <td
                                                                                                                                style="font-size:16px!important;line-height:26px!important;color: #40404c!important;padding:0px 30px 30px;font-weight: 600;">
                                                                                                                                ${data.appName} Team
                                                                                                                            </td>
                                                                                                                        </tr>
                                                                                                                    </tbody>
                                                                                                                </table>
                                                                                                            </td>
                                                                                                        </tr>
                                                                                                        <tr>
                                                                                                            <td align="center"
                                                                                                                style="font-size:15px!important;line-height:26px!important;color: #898c9b!important;padding:30px 5px 40px;font-weight: 400;">
                                                                                                                Questions? Email us at <a href="mailto:${data.supportMail}"
                                                                                                                    style="color: #21cc99!important;font-weight: 500;text-decoration: none!important;">${data.supportMail}</a>
                                                                                                            </td>
                                                                                                        </tr>
                                                                                                    </tbody>
                                                                                                </table>
                                                                                            </td>
                                                                                        </tr>
                                                                                    </tbody>
                                                                                </table>
                                                                            </td>
                                                                        </tr>
                                                                    </tbody>
                                                                </table>
                                                            </td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </body>
                        </html>`
        return html
    },
    freeUserMail: async (data) => {

        let html = `<html>
                            <head>
                                <title></title>
                                <link rel="preconnect" href="https://fonts.gstatic.com">
                                    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap" rel="stylesheet">
                                    </head>
                                    <body style="box-sizing: border-box;">
                                        <table width="700" align="center" bgcolor="#f9f9f9" cellpadding="0" cellspacing="0"
                                            style="font-family: 'Poppins', sans-serif!important;text-align:center;margin:auto!important;">
                                            <tbody>
                                                <tr>
                                                    <td align="center" valign="top">
                                                        <table width="700" cellpadding="0" cellspacing="0" style="margin:auto!important;">
                                                            <tbody>
                                                                <tr>
                                                                    <td align="center">
                                                                        <table border="0" cellpadding="0" cellspacing="0" width="100%">
                                                                            <tbody>
                                                                                <tr>
                                                                                    <td style="background-color:#f9f9f9;">
                                                                                        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#f9f9f9;">
                                                                                            <tbody>
                                                                                                <tr>
                                                                                                    <td style="padding: 40px 30px 0;">
                                                                                                        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: auto;">
                                                                                                            <tbody>
                                                                                                                <tr>
                                                                                                                    <td align="center" width="100%" style="background-color:#ffffff;border: 1px solid #fef1e6;box-shadow: 0px 0px 29px 0px #eaeaea;">
                                                                                                                        <table border="0" cellpadding="0" cellspacing="0" width="100%" bgcolor="#ffffff">
                                                                                                                            <tbody>
                                                                                                                                <tr>
                                                                                                                                    <td style="padding: 30px 30px 0px;">
                                                                                                                                        <img alt="images" src='${data.logo}' style="border:0;">
                                                                                                                                    </td>
                                                                                                                                </tr>
                                                                                                                            </tbody>
                                                                                                                        </table>
                                                                                                                        <table border="0" cellpadding="0" cellspacing="0" width="100%" bgcolor="#ffffff">
                                                                                                                            <tbody>
                                                                                                                                <tr>
                                                                                                                                    <td style="font-size:24px!important;line-height:26px!important;color: #40404c!important;padding:30px 30px 0;font-weight: 700;">
                                                                                                                                        Hey ${data.name},
                                                                                                                                    </td>
                                                                                                                                </tr>
                                                                                                                                <tr>
                                                                                                                                    <td style="font-size:15px!important;line-height:26px!important;color: #898c9b!important;padding:20px 30px 0;font-weight: 400;">
                                                                                                                                        Welcome to ${data.appName}! We’re excited to have you on board and can’t wait for you to explore everything we offer.
                                                                                                                                    </td>
                                                                                                                                </tr>
                                                                                                                                <tr>
                                                                                                                                    <td style="font-size:14px!important;line-height:26px!important;color: #898c9b!important;padding:5px 30px 0;font-weight: 400;">
                                                                                                                                        If you have any questions or need assistance, feel free to reach out to our support team at ${data.supportMail}. We’re here to help!
                                                                                                                                    </td>
                                                                                                                                </tr>
                                                                                                                                <tr>
                                                                                                                                    <td style="font-size:14px!important;line-height:26px!important;color: #898c9b!important;padding:5px 30px 0;font-weight: 400;">
                                                                                                                                        Thank you for being a valued customer!
                                                                                                                                    </td>
                                                                                                                                </tr>
                                                                                                                                <tr>
                                                                                                                                    <td style="font-size:16px!important;line-height:26px!important;color: #40404c!important;padding:10px 30px 0;font-weight: 600;">
                                                                                                                                        Cheers,
                                                                                                                                    </td>
                                                                                                                                </tr>
                                                                                                                                <tr>
                                                                                                                                    <td style="font-size:16px!important;line-height:26px!important;color: #40404c!important;padding:0px 30px 30px;font-weight: 600;">
                                                                                                                                        ${data.appName} Team
                                                                                                                                    </td>
                                                                                                                                </tr>
                                                                                                                            </tbody>
                                                                                                                        </table>
                                                                                                                    </td>
                                                                                                                </tr>
                                                                                                                <tr>
                                                                                                                    <td align="center" style="font-size:15px!important;line-height:26px!important;color: #898c9b!important;padding:30px 5px 40px;font-weight: 400;">
                                                                                                                        Questions? Email us at <a href="mailto:${data.supportMail}" style="color: #21cc99!important;font-weight: 500;text-decoration: none!important;">${data.supportMail}</a>
                                                                                                                    </td>
                                                                                                                </tr>
                                                                                                            </tbody>
                                                                                                        </table>
                                                                                                    </td>
                                                                                                </tr>
                                                                                            </tbody>
                                                                                        </table>
                                                                                    </td>
                                                                                </tr>
                                                                            </tbody>
                                                                        </table>
                                                                    </td>
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </body>
                                </html>`;
        return html;
    },
    forgetPassword: async (data) => {
        let html = `<html>
                                    <head>
                                        <title></title>
                                        <link rel="preconnect" href="https://fonts.gstatic.com">
                                            <link href="https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,300;1,400;1,500;1,600;1,700;1,800&display=swap" rel="stylesheet">
                                            </head>
                                            <body style="box-sizing: border-box;">
                                                <table width="700" align="center" bgcolor="#f9f9f9" cellpadding="0" cellspacing="0" style="font-family: 'Poppins', sans-serif!important;text-align:center;margin:auto!important;">
                                                    <tbody>
                                                        <tr>
                                                            <td align="center" valign="top">
                                                                <table width="700" cellpadding="0" cellspacing="0" style="margin:auto!important;">
                                                                    <tbody>
                                                                        <tr>
                                                                            <td align="center">
                                                                                <table border="0" cellpadding="0" cellspacing="0" width="100%">
                                                                                    <tbody>
                                                                                        <tr>
                                                                                            <td style="background-color:#f9f9f9;">
                                                                                                <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#f9f9f9;">
                                                                                                    <tbody>
                                                                                                        <tr>
                                                                                                            <td style="padding: 40px 30px 0;">
                                                                                                                <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: auto;">
                                                                                                                    <tbody>
                                                                                                                        <tr>
                                                                                                                            <td align="center" width="100%" style="background-color:#ffffff;border: 1px solid #fef1e6;box-shadow: 0px 0px 29px 0px #eaeaea;">
                                                                                                                                <table border="0" cellpadding="0" cellspacing="0" width="100%" bgcolor="#ffffff">
                                                                                                                                    <tbody>
                                                                                                                                        <tr>
                                                                                                                                            <td style="padding: 30px 30px 0px;">
                                                                                                                                                <img alt="logo" src='${data.logo}' style="border:0;">
                                                                                                                                            </td>
                                                                                                                                        </tr>
                                                                                                                                    </tbody>
                                                                                                                                </table>
                                                                                                                                <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background: #ffffff!important;" bgcolor="#ffffff">
                                                                                                                                    <tbody>
                                                                                                                                        <tr>
                                                                                                                                            <td style="font-size:24px!important;line-height:26px!important;color: #40404c!important;padding:30px 30px 0;font-weight: 700;">
                                                                                                                                                Hi ${data.name},
                                                                                                                                            </td>
                                                                                                                                        </tr>
                                                                                                                                        <tr>
                                                                                                                                            <td style="font-size:18px!important;line-height:26px!important;color: #898c9b!important;padding:20px 30px 0;font-weight: 400;">
                                                                                                                                                We received a request to reset your password for your ${data.appName} account.
                                                                                                                                            </td>
                                                                                                                                        </tr>
                                                                                                                                        <tr>
                                                                                                                                            <td style="font-size:18px!important;line-height:26px!important;color: #898c9b!important;padding:20px 30px 0;font-weight: 400;">
                                                                                                                                                Click the button below to reset it. This link will expire after a limited time for your security.
                                                                                                                                            </td>
                                                                                                                                        </tr>
                                                                                                                                        <tr>
                                                                                                                                            <td align="center" style="padding: 30px;">
                                                                                                                                                <a href="${data.resetlink}" style="background-color:#21cc99;color:#ffffff;padding:15px 30px;border-radius:5px;font-size:16px;font-weight:600;text-decoration:none;display:inline-block;">
                                                                                                                                                    Reset Password
                                                                                                                                                </a>
                                                                                                                                            </td>
                                                                                                                                        </tr>
                                                                                                                                        <tr>
                                                                                                                                            <td style="font-size:16px!important;line-height:26px!important;color: #898c9b!important;padding:10px 30px 0;font-weight: 400;">
                                                                                                                                                If you did not request a password reset, please ignore this email. Your password will remain unchanged.
                                                                                                                                            </td>
                                                                                                                                        </tr>
                                                                                                                                        <tr>
                                                                                                                                            <td style="font-size:16px!important;line-height:26px!important;color: #40404c!important;padding:30px 30px 0;font-weight: 600;">
                                                                                                                                                Thanks,
                                                                                                                                            </td>
                                                                                                                                        </tr>
                                                                                                                                        <tr>
                                                                                                                                            <td style="font-size:16px!important;line-height:26px!important;color: #40404c!important;padding:0px 30px 30px;font-weight: 600;">
                                                                                                                                                ${data.appName} Team
                                                                                                                                            </td>
                                                                                                                                        </tr>
                                                                                                                                    </tbody>
                                                                                                                                </table>
                                                                                                                            </td>
                                                                                                                        </tr>
                                                                                                                        <tr>
                                                                                                                            <td align="center" style="font-size:15px!important;line-height:26px!important;color: #898c9b!important;padding:30px 5px 40px;font-weight: 400;">
                                                                                                                                Questions? Email us at <a href="mailto:${data.supportMail}" style="color: #21cc99!important;font-weight: 500;text-decoration: none!important;">${data.supportMail}</a>
                                                                                                                            </td>
                                                                                                                        </tr>
                                                                                                                    </tbody>
                                                                                                                </table>
                                                                                                            </td>
                                                                                                        </tr>
                                                                                                    </tbody>
                                                                                                </table>
                                                                                            </td>
                                                                                        </tr>
                                                                                    </tbody>
                                                                                </table>
                                                                            </td>
                                                                        </tr>
                                                                    </tbody>
                                                                </table>
                                                            </td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            </body>
                                        </html>
                                        `
        return html
    },
    sentOTP: async (data) => {
        let html = `<html>

<head>
    <title>Verify Your Email</title>
    <link rel="preconnect" href="https://fonts.gstatic.com">
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap" rel="stylesheet">
</head>

<body style="box-sizing: border-box;">
    <table width="700" align="center" bgcolor="#f9f9f9" cellpadding="0" cellspacing="0"
        style="font-family: 'Poppins', sans-serif; text-align:center; margin:auto;">
        <tr>
            <td align="center" valign="top">
                <table width="700" cellpadding="0" cellspacing="0" style="margin:auto;">
                    <tr>
                        <td align="center">
                            <table width="100%" border="0" cellpadding="0" cellspacing="0" bgcolor="#ffffff"
                                style="border:1px solid #fef1e6; box-shadow:0 0 29px #eaeaea;">
                                <tr>
                                    <td style="padding:30px;">
                                        <img alt="logo" src="${data.logo}"
                                            style="border:0; max-height: 60px;">
                                    </td>
                                </tr>
                                <tr>
                                    <td
                                        style="font-size:24px; line-height:26px; color:#40404c; padding:0 30px; font-weight:700;">
                                        Hi ${data.name},
                                    </td>
                                </tr>
                                <tr>
                                    <td
                                        style="font-size:18px; line-height:26px; color:#898c9b; padding:20px 30px; font-weight:400;">
                                        Welcome to ${data.appName}! Please use the OTP below to verify your email
                                        address.
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding:20px;text-align: center;">
                                        <div
                                            style="display:inline-block; padding:10px 25px; font-size:26px; font-weight:700; letter-spacing:6px; color:#21cc99; border:2px dashed #21cc99; border-radius:8px;">
                                            ${data.otp}
                                        </div>
                                    </td>
                                </tr>
                                <tr>
                                    <td
                                        style="font-size:16px; line-height:26px; color:#898c9b; padding:10px 30px; font-weight:400;">
                                        If you did not create an account, you can safely ignore this email.
                                    </td>
                                </tr>
                                <tr>
                                    <td
                                        style="font-size:16px; line-height:26px; color:#40404c; padding:30px 30px 0; font-weight:600;">
                                        Thanks,
                                    </td>
                                </tr>
                                <tr>
                                    <td
                                        style="font-size:16px; line-height:26px; color:#40404c; padding:0 30px 30px; font-weight:600;">
                                        ${data.appName} Team
                                    </td>
                                </tr>
                                <tr>
                                    <td align="center"
                                        style="font-size:15px; line-height:26px; color:#898c9b; padding:30px 5px 40px; font-weight:400;">
                                        Questions? Email us at <a href="mailto:${data.supportMail}"
                                            style="color:#21cc99; font-weight:500; text-decoration:none;">${data.supportMail}</a>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>

</html>`
        return html
    },
    failedRefreshSocialToken: async (data) => {
        let html = `<html>
                                                    <head>
                                                        <title></title>
                                                        <link rel="preconnect" href="https://fonts.gstatic.com">
                                                            <link
                                                                href="https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,300;1,400;1,500;1,600;1,700;1,800&display=swap"
                                                                rel="stylesheet">
                                                            </head>
                                                            <body style="box-sizing: border-box;">
                                                                <table width="700" align="center" bgcolor="#f9f9f9" cellpadding="0" cellspacing="0"
                                                                    style="font-family: 'Poppins', sans-serif!important;text-align:center;margin:auto!important;">
                                                                    <tbody>
                                                                        <tr>
                                                                            <td align="center" valign="top">
                                                                                <table width="700" cellpadding="0" cellspacing="0" style="margin:auto!important;">
                                                                                    <tbody>
                                                                                        <tr>
                                                                                            <td align="center">
                                                                                                <table border="0" cellpadding="0" cellspacing="0" width="100%">
                                                                                                    <tbody>
                                                                                                        <tr>
                                                                                                            <td style="background-color:#f9f9f9;">
                                                                                                                <table border="0" cellpadding="0" cellspacing="0" width="100%"
                                                                                                                    style="background-color:#f9f9f9;">
                                                                                                                    <tbody>
                                                                                                                        <tr>
                                                                                                                            <td style="padding: 40px 30px 0;">
                                                                                                                                <table border="0" cellpadding="0" cellspacing="0"
                                                                                                                                    width="100%" style="margin: auto;">
                                                                                                                                    <tbody>
                                                                                                                                        <tr>
                                                                                                                                            <td align="center" width="100%"
                                                                                                                                                style="background-color:#ffffff;border: 1px solid #fef1e6;box-shadow: 0px 0px 29px 0px #eaeaea;">
                                                                                                                                                <table border="0" cellpadding="0"
                                                                                                                                                    cellspacing="0" width="100%"
                                                                                                                                                    bgcolor="#ffffff">
                                                                                                                                                    <tbody>
                                                                                                                                                        <tr>
                                                                                                                                                            <td
                                                                                                                                                                style="padding: 30px 30px 0px;">
                                                                                                                                                                <img alt="images"
                                                                                                                                                                    src='${process.env.API_URL + data.logo}'
                                                                                                                                                                    style="border:0;">
                                                                                                                                                            </td>
                                                                                                                                                        </tr>
                                                                                                                                                    </tbody>
                                                                                                                                                </table>
                                                                                                                                                <table border="0" cellpadding="0"
                                                                                                                                                    cellspacing="0" width="100%"
                                                                                                                                                    style="background: #ffffff!important;"
                                                                                                                                                    bgcolor="#ffffff">
                                                                                                                                                    <tbody>
                                                                                                                                                        <tr>
                                                                                                                                                            <td
                                                                                                                                                                style="font-size:24px!important;line-height:26px!important;color: #40404c!important;padding:30px 30px 0;font-weight: 700;">
                                                                                                                                                                Hey ${data.name},
                                                                                                                                                            </td>
                                                                                                                                                        </tr>
                                                                                                                                                        <tr>
                                                                                                                                                            <td
                                                                                                                                                                style="font-size:18px!important;line-height:26px!important;color: #898c9b!important;padding:20px 30px 0;font-weight: 400;">
                                                                                                                                                                Your ${data.type}
                                                                                                                                                                integration with the
                                                                                                                                                                name "${data.pname}"
                                                                                                                                                                has expired.
                                                                                                                                                                To continue using
                                                                                                                                                                its features without
                                                                                                                                                                interruption, please
                                                                                                                                                                reauthorize the
                                                                                                                                                                account by clicking
                                                                                                                                                                the "Reintegrate"
                                                                                                                                                                button.
                                                                                                                                                                If you need
                                                                                                                                                                assistance, feel
                                                                                                                                                                free to contact our
                                                                                                                                                                support team.
                                                                                                                                                            </td>
                                                                                                                                                        </tr>
                                                                                                                                                        <tr>
                                                                                                                                                            <td
                                                                                                                                                                style="font-size:16px!important;line-height:26px!important;color: #40404c!important;padding:30px 30px 0;font-weight: 600;">
                                                                                                                                                                Cheers,</td>
                                                                                                                                                        </tr>
                                                                                                                                                        <tr>
                                                                                                                                                            <td
                                                                                                                                                                style="font-size:16px!important;line-height:26px!important;color: #40404c!important;padding:0px 30px 30px;font-weight: 600;">
                                                                                                                                                                ${data.appName} Team
                                                                                                                                                            </td>
                                                                                                                                                        </tr>
                                                                                                                                                    </tbody>
                                                                                                                                                </table>
                                                                                                                                            </td>
                                                                                                                                        </tr>
                                                                                                                                        <tr>
                                                                                                                                            <td align="center"
                                                                                                                                                style="font-size:15px!important;line-height:26px!important;color: #898c9b!important;padding:30px 5px 40px;font-weight: 400;">
                                                                                                                                                Questions? Email us at <a
                                                                                                                                                    href="mailto:${data.supportMail}"
                                                                                                                                                    style="color: #21cc99!important;font-weight: 500;text-decoration: none!important;">${data.supportMail}</a>
                                                                                                                                            </td>
                                                                                                                                        </tr>
                                                                                                                                    </tbody>
                                                                                                                                </table>
                                                                                                                            </td>
                                                                                                                        </tr>
                                                                                                                    </tbody>
                                                                                                                </table>
                                                                                                            </td>
                                                                                                        </tr>
                                                                                                    </tbody>
                                                                                                </table>
                                                                                            </td>
                                                                                        </tr>
                                                                                    </tbody>
                                                                                </table>
                                                                            </td>
                                                                        </tr>
                                                                    </tbody>
                                                                </table>
                                                            </body>

                                                        </html>`
        return html
    }
}
module.exports = emailTemplates
import { customer_support, logout, password, report, star, sub } from "../assets";

export const settings = [
    {
        label: 'View My active Subscription plans',
        image: sub,
        href: '/user/subsciption'
    },
    {
        label: 'Customer support',
        image: customer_support,
        href: 'support'
    },
    {
        label: 'Change Password',
        image: password,
        href: 'change-password'
    },
    // {
    //     label: 'Rate Labour Market',
    //     image: star,
    //     href: 'rate'
    // },
    {
        label: 'Report a Bug/Give feedback',
        image: report,
        href: 'report'
    }
]
import { Redirect } from 'expo-router';

export default function Index() {
    // The root layout handles auth state and redirects appropriately
    // This index redirects to auth by default, but the layout will
    // override if the user is authenticated
    return <Redirect href="/(auth)/welcome" />;
}

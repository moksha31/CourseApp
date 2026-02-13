export interface LoginRequest {
    username: string;
    password: string;
}

export interface RegisterRequest {
    email: string;
    password: string;
    username?: string;
}

export interface User {
    _id: string;
    username: string;
    email: string;
    avatar?: {
        url: string;
        localPath: string;
    };
    createdAt: string;
    updatedAt: string;
}

export interface AuthResponse {
    statusCode: number;
    data: {
        user: User;
        accessToken: string;
        refreshToken: string;
    };
    message: string;
    success: boolean;
}

// Course types (from randomproducts API)
export interface Course {
    id: number;
    title: string;
    description: string;
    price: string;
    thumbnail: string;
    images: string[];
    category?: string;
    rating?: number;
}

// Instructor types (from randomusers API) - UPDATED TO MATCH API
export interface Instructor {
    gender: string;
    name: {
        title: string;
        first: string;
        last: string;
    };
    location: any;
    email: string;
    login: any;
    dob: any;
    registered: any;
    phone: string;
    cell: string;
    id: any;
    picture: {
        large: string;
        medium: string;
        thumbnail: string;
    };
    nat: string;
}

// Combined type for display
export interface CourseWithInstructor extends Course {
    instructor?: Instructor;
    isBookmarked?: boolean;
    isEnrolled?: boolean;
}

// Navigation types
export type RootStackParamList = {
    Auth: undefined;
    Main: undefined;
    Login: undefined;
    Register: undefined;
    CourseDetails: { course: CourseWithInstructor };
    CourseViewer: { course: CourseWithInstructor };
};

export type MainTabParamList = {
    Courses: undefined;
    Bookmarks: undefined;
    Profile: undefined;
};

// Storage keys
export enum StorageKeys {
    AUTH_TOKEN = 'auth_token',
    USER_DATA = 'user_data',
    BOOKMARKS = 'bookmarks',
    ENROLLED_COURSES = 'enrolled_courses',
    LAST_OPENED = 'last_opened',
}
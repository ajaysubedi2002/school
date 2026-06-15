from django.test import TestCase, Client
from django.urls import reverse
from .models import User, TeacherProfile

class ProfileViewTestCase(TestCase):
    def setUp(self):
        # Create a test client and a test user
        self.client = Client()
        self.user = User.objects.create_user(
            username='testteacher', 
            password='password123',
            role=User.Role.TEACHER,
            phone_number='123456'
        )

    def test_edit_profile_updates_database(self):
        # 1. Log the user in programmatically
        self.client.login(username='testteacher', password='password123')
        
        # 2. Simulate a POST request (Django's test client handles CSRF automatically)
        # Note: Replace 'edit_profile' with whatever name you gave it in urls.py
        url = reverse('edit_profile') 
        data = {
            'first_name': 'NewName',
            'last_name': 'Teacher',
            'email': 'teacher@school.com',
            'phone_number': '987654',
            'employee_id': 'EMP123',
            'department': 'Science'
        }
        
        response = self.client.post(url, data)
        
        # 3. Assertions: Check if it redirects and updates the DB
        self.assertEqual(response.status_code, 302) # Expect redirect on success
        
        # Refresh user from database and check values
        self.user.refresh_from_db()
        self.assertEqual(self.user.first_name, 'NewName')
        
        # Check if teacher profile was created/updated properly
        profile = TeacherProfile.objects.get(user=self.user)
        self.assertEqual(profile.employee_id, 'EMP123')
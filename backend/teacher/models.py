# from django.db import models
# from authentications.models import TeacherProfile  # Adjust path if needed

# class CourseContent(models.Model):
#     title = models.CharField(max_length=255)
#     description = models.TextField(blank=True)
    
#     # FileField handles PDFs, Docs, zip files, etc.
#     file = models.FileField(upload_to='course_materials/') 

#     faculity = models.CharField (max_length=100)

#     semester = models.IntegerChoices()    
#     # uploaded_by = models.ForeignKey(TeacherProfile, on_delete=models.CASCADE, related_name='contents')
#     uploaded_by = models.ForeignKey(TeacherProfile,on_delete=models.CASCADE,null=True,blank=True)
#     uploaded_at = models.DateTimeField(auto_now_add=True)

#     def delete(self, *args, **kwargs):
#         if self.file:
#             self.file.delete(save=False)
#         super().delete(*args, **kwargs)

#     def __str__(self):
#         return self.title



from django.db import models
from authentications.models import TeacherProfile # Adjust path if needed

class CourseContent(models.Model):
    # Definition of choices
    class SemesterChoices(models.IntegerChoices):
        SEMESTER_1 = 1, 'First Semester'
        SEMESTER_2 = 2, 'Second Semester'
        SEMESTER_3 = 3, 'Third Semester'
        SEMESTER_4 = 4, 'Fourth Semester'
        SEMESTER_5 = 5, 'Fifth Semester'
        SEMESTER_6 = 6, 'Sixth Semester'
        SEMESTER_7 = 7, 'Seventh Semester'
        SEMESTER_8 = 8, 'Eighth Semester'

    class FacultyChoices(models.TextChoices):
        CS = 'CS', 'Computer Science'
        EE = 'EE', 'Electrical Engineering'
        ME = 'ME', 'Mechanical Engineering'
        BA = 'BA', 'Business Administration'

    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    
    # FileField handles PDFs, Docs, zip files, etc.
    file = models.FileField(upload_to='course_materials/')
    
    # Text choices added here
    faculty = models.CharField(
        max_length=100, 
        choices=FacultyChoices.choices, 
        default=FacultyChoices.CS
    )
    
    # Fixed: Assigned IntegerField using the SemesterChoices helper
    semester = models.IntegerField(
        choices=SemesterChoices.choices, 
        default=SemesterChoices.SEMESTER_1
    )
    
    # uploaded_by = models.ForeignKey(
    #     TeacherProfile, 
    #     on_delete=models.CASCADE, 
    #     null=True, 
    #     blank=True,
    #     related_name='contents'
    # )
    uploaded_by = models.ForeignKey(TeacherProfile,on_delete=models.CASCADE,null=True,blank=True)


    uploaded_at = models.DateTimeField(auto_now_add=True)

    def delete(self, *args, **kwargs):
        if self.file:
            self.file.delete(save=False)
        super().delete(*args, **kwargs)

    def __str__(self):
        return self.title

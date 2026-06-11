from django.db import models
from authentications.models import TeacherProfile  # Adjust path if needed

class CourseContent(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    
    # FileField handles PDFs, Docs, zip files, etc.
    file = models.FileField(upload_to='course_materials/') 
    
    # uploaded_by = models.ForeignKey(TeacherProfile, on_delete=models.CASCADE, related_name='contents')
    uploaded_by = models.ForeignKey(TeacherProfile,on_delete=models.CASCADE,null=True,blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def delete(self, *args, **kwargs):
        if self.file:
            self.file.delete(save=False)
        super().delete(*args, **kwargs)

    def __str__(self):
        return self.title
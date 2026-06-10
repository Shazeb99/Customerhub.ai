from django.shortcuts import redirect

def root_view(request):
    return redirect('http://localhost:3000')

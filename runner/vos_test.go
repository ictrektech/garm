package runner

import "testing"

func TestVOSInternalBaseURL(t *testing.T) {
	t.Run("default", func(t *testing.T) {
		t.Setenv("GARM_VOS_INTERNAL_BASE", "")
		if got := VOSInternalBaseURL(); got != vosInternalBase {
			t.Errorf("got %q, want %q", got, vosInternalBase)
		}
		if !VOSBaseIsDefault() {
			t.Error("the built-in address must report itself as default")
		}
	})

	t.Run("override trims trailing slash", func(t *testing.T) {
		t.Setenv("GARM_VOS_INTERNAL_BASE", "http://10.0.0.5:31001/")
		if got := VOSInternalBaseURL(); got != "http://10.0.0.5:31001" {
			t.Errorf("got %q", got)
		}
		if VOSBaseIsDefault() {
			t.Error("an override must not report itself as default")
		}
	})
}

func TestVOSGiteaURL(t *testing.T) {
	t.Run("derives from the internal base", func(t *testing.T) {
		t.Setenv("GARM_VOS_INTERNAL_BASE", "http://10.0.0.5:31001")
		t.Setenv("GARM_VOS_GITEA_BASE", "")
		if got, want := VOSGiteaURL(), "http://10.0.0.5:31001"+VOSGiteaPath; got != want {
			t.Errorf("got %q, want %q", got, want)
		}
	})

	t.Run("own override wins", func(t *testing.T) {
		t.Setenv("GARM_VOS_INTERNAL_BASE", "http://10.0.0.5:31001")
		t.Setenv("GARM_VOS_GITEA_BASE", "http://10.0.0.5:33000/app/com.ictrek.gitea")
		if got, want := VOSGiteaURL(), "http://10.0.0.5:33000/app/com.ictrek.gitea/"; got != want {
			t.Errorf("got %q, want %q", got, want)
		}
	})
}

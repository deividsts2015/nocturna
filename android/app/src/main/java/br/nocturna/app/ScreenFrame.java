package br.nocturna.app;

import android.content.Context;
import android.util.AttributeSet;
import android.widget.FrameLayout;

public final class ScreenFrame extends FrameLayout {
    private boolean fill;

    public ScreenFrame(Context context, AttributeSet attrs) {
        super(context, attrs);
    }

    public void setFill(boolean fill) {
        this.fill = fill;
        requestLayout();
    }

    @Override
    protected void onMeasure(int widthMeasureSpec, int heightMeasureSpec) {
        int width = MeasureSpec.getSize(widthMeasureSpec);
        if (fill) {
            super.onMeasure(widthMeasureSpec, heightMeasureSpec);
            return;
        }
        super.onMeasure(
                MeasureSpec.makeMeasureSpec(width, MeasureSpec.EXACTLY),
                MeasureSpec.makeMeasureSpec(width * 9 / 16, MeasureSpec.EXACTLY));
    }
}
